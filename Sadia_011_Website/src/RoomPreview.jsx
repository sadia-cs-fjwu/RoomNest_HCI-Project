import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { categories, products } from './data/products'
import { useStore } from './context/store'
import { formatPrice } from './utils/formatPrice'
import { getColorHex, getCutoutDataUrl } from './utils/cutoutStudio'
import './RoomPreview.css'

const sampleRooms = [
  { id: 'empty-living', name: 'Empty Living Room', tag: 'Recommended', src: '/rooms/empty-living-room.jpg' },
  { id: 'empty-bedroom', name: 'Empty Bedroom', tag: 'Sunlit oak', src: '/rooms/empty-bedroom.jpg' },
  { id: 'empty-dining', name: 'Empty Dining Room', tag: 'Herringbone', src: '/rooms/empty-dining-room.jpg' },
  { id: 'styled-living', name: 'Styled Living Room', tag: 'Furnished', src: '/rooms/living-room.jpg' },
]

const maxFurniture = 12

function getRotatedBounds(item, stageRatio) {
  const width = item.width / 100
  const height = (width * stageRatio) / item.aspect
  const radians = (item.rotation * Math.PI) / 180
  return {
    width: Math.abs(width * Math.cos(radians)) + Math.abs((height / stageRatio) * Math.sin(radians)),
    height: Math.abs(width * stageRatio * Math.sin(radians)) + Math.abs(height * Math.cos(radians)),
  }
}

function clampFurniture(item, stageRatio) {
  const bounds = getRotatedBounds(item, stageRatio)
  const scale = Math.min(1, 1 / bounds.width, 1 / bounds.height)
  const adjustedItem = scale < 1 ? { ...item, width: item.width * scale } : item
  const adjustedBounds = getRotatedBounds(adjustedItem, stageRatio)
  return {
    ...adjustedItem,
    x: Math.min(100 - adjustedBounds.width * 50, Math.max(adjustedBounds.width * 50, item.x)),
    y: Math.min(100 - adjustedBounds.height * 50, Math.max(adjustedBounds.height * 50, item.y)),
  }
}

function makeImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Unable to load image: ${src}`))
    image.src = src
  })
}

async function renderCompositeCanvas(roomSrc, items, productsList, targetMaxWidth = 1600) {
  const [roomImage, furnitureImages] = await Promise.all([
    makeImage(roomSrc),
    Promise.all(
      items.map((item) => {
        const product = productsList.find((entry) => entry.id === item.productId)
        return makeImage(getCutoutDataUrl(product, item.color))
      }),
    ),
  ])

  const scale = roomImage.naturalWidth > targetMaxWidth ? targetMaxWidth / roomImage.naturalWidth : 1
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(roomImage.naturalWidth * scale)
  canvas.height = Math.round(roomImage.naturalHeight * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable')

  context.drawImage(roomImage, 0, 0, canvas.width, canvas.height)

  items.forEach((item, index) => {
    const image = furnitureImages[index]
    const width = (item.width / 100) * canvas.width
    const height = width / item.aspect
    const centerX = (item.x / 100) * canvas.width
    const centerY = (item.y / 100) * canvas.height
    const tiltFactor = 1 - Math.abs(item.tilt || 0) * 0.012
    const shadowStrength = (item.shadow ?? 70) / 100

    context.save()
    context.translate(centerX, centerY)
    context.rotate((item.rotation * Math.PI) / 180)
    context.scale(1, Math.max(0.72, tiltFactor))

    if (shadowStrength > 0.05) {
      context.save()
      context.filter = `blur(${Math.round(12 * scale)}px)`
      context.fillStyle = `rgba(32, 26, 19, ${(0.34 * shadowStrength).toFixed(2)})`
      context.beginPath()
      context.ellipse(0, height * 0.44, width * 0.39, Math.max(5, width * 0.042), 0, 0, Math.PI * 2)
      context.fill()
      context.restore()
    }

    const brightness = item.lighting ?? 100
    if (brightness !== 100) {
      context.filter = `brightness(${brightness}%) contrast(102%)`
    }
    if (item.flipped) context.scale(-1, 1)
    context.drawImage(image, -width / 2, -height / 2, width, height)
    context.restore()
  })

  return canvas
}

export default function RoomPreview() {
  const [searchParams] = useSearchParams()
  const { setCart, notify } = useStore()
  const stageRef = useRef(null)
  const dragRef = useRef(null)
  const sliderDragRef = useRef(false)
  const uploadedUrlsRef = useRef(new Set())
  const initialProductLoadedRef = useRef(false)
  const notifyRef = useRef(notify)

  const [roomSrc, setRoomSrc] = useState(sampleRooms[0].src)
  const [roomName, setRoomName] = useState(sampleRooms[0].name)
  const [roomSize, setRoomSize] = useState({ width: 4, height: 3 })
  const [roomLoading, setRoomLoading] = useState(true)
  const [roomError, setRoomError] = useState('')
  const [isDragOver, setIsDragOver] = useState(false)

  const [roomState, setRoomState] = useState({ items: [], past: [], future: [] })
  const furniture = roomState.items
  const [selectedId, setSelectedId] = useState(null)

  const [category, setCategory] = useState('All')
  const [catalogQuery, setCatalogQuery] = useState('')

  const [mode, setMode] = useState('edit') // 'edit' | 'generating' | 'compare'
  const [splitPos, setSplitPos] = useState(54)
  const [saveLoading, setSaveLoading] = useState(false)
  const [savedLooks, setSavedLooks] = useState([])
  const [compareIds, setCompareIds] = useState([])

  const previewProducts = products
  const visibleProducts = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase()
    return previewProducts.filter((product) => {
      const catMatch = category === 'All' || product.category === category
      const textMatch = !q || `${product.name} ${product.category} ${product.material}`.toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [category, catalogQuery, previewProducts])

  const selectedFurniture = furniture.find((item) => item.id === selectedId)
  const selectedProduct = previewProducts.find((product) => product.id === selectedFurniture?.productId)
  const stageRatio = roomSize.width / roomSize.height

  useEffect(() => {
    const uploadedUrls = uploadedUrlsRef.current
    return () => {
      uploadedUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  useEffect(() => {
    notifyRef.current = notify
  }, [notify])

  const commitFurniture = useCallback((updater, recordHistory = true) => {
    setRoomState((prev) => {
      const nextItems = typeof updater === 'function' ? updater(prev.items) : updater
      if (!recordHistory || nextItems === prev.items) {
        return { ...prev, items: nextItems }
      }
      return {
        items: nextItems,
        past: [...prev.past.slice(-19), prev.items],
        future: [],
      }
    })
  }, [])

  const undo = useCallback(() => {
    setRoomState((prev) => {
      if (!prev.past.length) return prev
      const previous = prev.past[prev.past.length - 1]
      return {
        items: previous,
        past: prev.past.slice(0, -1),
        future: [prev.items, ...prev.future],
      }
    })
  }, [])

  const redo = useCallback(() => {
    setRoomState((prev) => {
      if (!prev.future.length) return prev
      const nextItems = prev.future[0]
      return {
        items: nextItems,
        past: [...prev.past, prev.items],
        future: prev.future.slice(1),
      }
    })
  }, [])

  useEffect(() => {
    if (initialProductLoadedRef.current) return
    const product = previewProducts.find((item) => item.id === searchParams.get('product'))
    if (!product || roomLoading) return
    initialProductLoadedRef.current = true
    const requestedColor = searchParams.get('color')
    const validColor = product.colors.includes(requestedColor) ? requestedColor : product.colors[0]
    let active = true
    const cutoutUrl = getCutoutDataUrl(product, validColor)
    makeImage(cutoutUrl).then((image) => {
      if (!active) return
      const item = clampFurniture({
        id: `${product.id}-${Date.now()}`,
        productId: product.id,
        color: validColor,
        x: 50,
        y: product.category === 'Decor' && product.cutoutShape === 'decor-pendant' ? 28 : product.category === 'Decor' && product.cutoutShape === 'decor-mirror' ? 42 : 70,
        width: product.defaultWidth || 30,
        aspect: image.naturalWidth / image.naturalHeight || 1.4,
        rotation: 0,
        tilt: 0,
        lighting: 100,
        shadow: 75,
        flipped: false,
      }, stageRatio)
      commitFurniture((current) => (current.length >= maxFurniture ? current : [...current, item]), false)
      setSelectedId(item.id)
    }).catch(() => notifyRef.current('This item could not be loaded into your room.', 'error'))
    return () => { active = false }
  }, [commitFurniture, previewProducts, roomLoading, searchParams, stageRatio])

  useEffect(() => {
    function onKeyDown(event) {
      const target = event.target
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
        return
      }
      if (!selectedId || mode !== 'edit') return
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        commitFurniture((current) => current.filter((item) => item.id !== selectedId))
        setSelectedId(null)
        return
      }
      const step = event.shiftKey ? 4 : 1
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault()
        const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0
        const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0
        commitFurniture(
          (current) => current.map((item) => (
            item.id === selectedId ? clampFurniture({ ...item, x: item.x + dx, y: item.y + dy }, stageRatio) : item
          )),
          false,
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [commitFurniture, mode, redo, selectedId, stageRatio, undo])

  const updateFurniture = useCallback((id, change) => {
    commitFurniture(
      (current) => current.map((item) => (
        item.id === id ? clampFurniture({ ...item, ...change }, stageRatio) : item
      )),
      false,
    )
  }, [commitFurniture, stageRatio])

  function chooseRoom(room) {
    setRoomSrc(room.src)
    setRoomName(room.name)
    setRoomError('')
    setRoomLoading(true)
    if (mode === 'compare') setMode('edit')
  }

  function processRoomFile(file) {
    if (!file) return
    const acceptedType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      || /\.(jpe?g|png|webp)$/i.test(file.name)
    if (!acceptedType) {
      setRoomError('Please choose a JPG, PNG, or WebP room image.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setRoomError('That photo is over 8 MB. Choose a smaller image.')
      return
    }
    const url = URL.createObjectURL(file)
    uploadedUrlsRef.current.add(url)
    setRoomSrc(url)
    setRoomName(`Your room · ${file.name.replace(/\.[^.]+$/, '')}`)
    setRoomError('')
    setRoomLoading(true)
    if (mode === 'compare') setMode('edit')
    notify('Room photo loaded — now place furniture onto your floor.')
  }

  function handleRoomUpload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    processRoomFile(file)
  }

  function handleRoomDrop(event) {
    event.preventDefault()
    setIsDragOver(false)
    const file = event.dataTransfer?.files?.[0]
    if (file) processRoomFile(file)
  }

  function handleRoomLoaded(event) {
    const image = event.currentTarget
    const nextSize = { width: image.naturalWidth, height: image.naturalHeight }
    const nextRatio = nextSize.width / nextSize.height
    setRoomSize(nextSize)
    commitFurniture((current) => current.map((item) => clampFurniture(item, nextRatio)), false)
    setRoomLoading(false)
  }

  function handleRoomError() {
    const failedSrc = roomSrc
    setRoomLoading(false)
    if (failedSrc !== sampleRooms[0].src) {
      if (uploadedUrlsRef.current.has(failedSrc)) {
        URL.revokeObjectURL(failedSrc)
        uploadedUrlsRef.current.delete(failedSrc)
      }
      setRoomSrc(sampleRooms[0].src)
      setRoomName(sampleRooms[0].name)
      setRoomLoading(true)
      setRoomError('This room photo could not be opened. Switched back to the Empty Living Room.')
    } else {
      setRoomError('The sample room image could not be loaded. Please refresh the page to try again.')
    }
  }

  async function addFurniture(product) {
    if (furniture.length >= maxFurniture) {
      notify('You can place up to 12 pieces in a room.', 'error')
      return
    }
    if (mode === 'compare') setMode('edit')
    try {
      const color = product.colors[0]
      const cutoutUrl = getCutoutDataUrl(product, color)
      const image = await makeImage(cutoutUrl)
      const defaultY = product.cutoutShape === 'decor-pendant'
        ? 25
        : product.cutoutShape === 'decor-mirror'
          ? 40
          : product.cutoutShape === 'decor-rug'
            ? 80
            : 70
      const offset = (furniture.length % 4) * 3 - 4
      const item = clampFurniture({
        id: `${product.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        productId: product.id,
        color,
        x: 50 + offset,
        y: defaultY,
        width: product.defaultWidth || 28,
        aspect: image.naturalWidth / image.naturalHeight || 1.4,
        rotation: 0,
        tilt: 0,
        lighting: 100,
        shadow: 75,
        flipped: false,
      }, stageRatio)

      commitFurniture((current) => {
        if (current.length >= maxFurniture) return current
        return [...current, item]
      })
      setSelectedId(item.id)
      notify(`${product.name} placed in room`)
    } catch {
      notify('This furniture item could not be loaded. Please try another piece.', 'error')
    }
  }

  function startPointerAction(event, item, modeAction = 'move') {
    if (mode !== 'edit') return
    event.preventDefault()
    event.stopPropagation()
    const stage = stageRef.current
    if (!stage) return
    const bounds = stage.getBoundingClientRect()
    dragRef.current = {
      id: item.id,
      mode: modeAction,
      startX: event.clientX,
      startY: event.clientY,
      initialX: item.x,
      initialY: item.y,
      initialWidth: item.width,
      stageWidth: bounds.width,
      stageHeight: bounds.height,
      snapshot: furniture,
      moved: false,
    }
    setSelectedId(item.id)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function movePointerAction(event) {
    const drag = dragRef.current
    if (!drag) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) drag.moved = true
    if (drag.mode === 'resize') {
      updateFurniture(drag.id, { width: Math.max(5, Math.min(85, drag.initialWidth + (dx / drag.stageWidth) * 100)) })
      return
    }
    updateFurniture(drag.id, {
      x: drag.initialX + (dx / drag.stageWidth) * 100,
      y: drag.initialY + (dy / drag.stageHeight) * 100,
    })
  }

  function endPointerAction() {
    const drag = dragRef.current
    if (drag && drag.moved && drag.snapshot) {
      setRoomState((prev) => ({
        ...prev,
        past: [...prev.past.slice(-19), drag.snapshot],
        future: [],
      }))
    }
    dragRef.current = null
  }

  function updateSplitFromPointer(clientX) {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const pct = Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100))
    setSplitPos(Math.round(pct))
  }

  function generatePreview() {
    if (!furniture.length) {
      notify('Place at least one furniture piece in Step 2 before generating a preview.', 'error')
      return
    }
    setSelectedId(null)
    setMode('generating')
    window.setTimeout(() => {
      setMode('compare')
      setSplitPos(55)
      notify('Room preview generated! Drag the slider to compare Before & After.')
    }, 550)
  }

  async function saveLookSnapshot() {
    if (!furniture.length || roomLoading) return
    setSaveLoading(true)
    try {
      const canvas = await renderCompositeCanvas(roomSrc, furniture, previewProducts, 960)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88)
      const primaryProduct = previewProducts.find((p) => p.id === furniture[0]?.productId)
      const lookTotal = furniture.reduce((sum, item) => {
        const product = previewProducts.find((entry) => entry.id === item.productId)
        return sum + (product?.price || 0)
      }, 0)
      const look = {
        id: `look-${Date.now()}`,
        title: `Look ${savedLooks.length + 1} · ${primaryProduct?.name.split(' ').slice(0, 2).join(' ') || 'Room'}`,
        roomName,
        roomSrc,
        thumbnail: dataUrl,
        total: lookTotal,
        items: furniture.map((f) => ({ ...f })),
      }
      setSavedLooks((prev) => {
        const next = [look, ...prev].slice(0, 4)
        setCompareIds(next.slice(0, 2).map((l) => l.id))
        return next
      })
      notify('Look saved to your comparison strip below.')
    } catch {
      notify('Could not capture this look.', 'error')
    } finally {
      setSaveLoading(false)
    }
  }

  async function downloadPreviewPng() {
    if (!roomSrc || roomLoading) return
    setSaveLoading(true)
    try {
      const canvas = await renderCompositeCanvas(roomSrc, furniture, previewProducts, 1800)
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('PNG export failed'))), 'image/png')
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `roomnest-preview-${Date.now().toString().slice(-4)}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      notify('High-resolution room preview PNG downloaded.')
    } catch {
      notify('We could not save this preview. Please try again.', 'error')
    } finally {
      setSaveLoading(false)
    }
  }

  function clearFurniture() {
    if (!furniture.length || !window.confirm('Clear all placed furniture from this room?')) return
    commitFurniture([])
    setSelectedId(null)
    if (mode === 'compare') setMode('edit')
  }

  function moveLayer(id, direction) {
    commitFurniture((current) => {
      const index = current.findIndex((item) => item.id === id)
      if (index === -1) return current
      const targetIndex = direction === 'up' ? Math.min(current.length - 1, index + 1) : Math.max(0, index - 1)
      if (index === targetIndex) return current
      const next = [...current]
      const [moved] = next.splice(index, 1)
      next.splice(targetIndex, 0, moved)
      return next
    })
  }

  function addLookToCart(itemsToAdd = furniture) {
    if (!itemsToAdd.length) return
    const additions = itemsToAdd.reduce((items, item) => {
      const product = previewProducts.find((entry) => entry.id === item.productId)
      if (!product) return items
      const color = item.color || product.colors[0]
      const existing = items.find((entry) => entry.product.id === product.id && entry.color === color)
      if (existing) existing.quantity += 1
      else items.push({ product, color, quantity: 1 })
      return items
    }, [])
    setCart((current) => additions.reduce((next, addition) => {
      const existing = next.find((item) => item.id === addition.product.id && item.color === addition.color)
      if (existing) {
        return next.map((item) => (
          item.id === addition.product.id && item.color === addition.color
            ? { ...item, quantity: Math.min(10, item.quantity + addition.quantity) }
            : item
        ))
      }
      return [...next, { ...addition.product, color: addition.color, quantity: Math.min(10, addition.quantity) }]
    }, current))
    notify('Placed furniture added to your cart.')
  }

  function loadSavedLook(look) {
    setRoomSrc(look.roomSrc)
    setRoomName(look.roomName)
    commitFurniture(look.items.map((item) => ({ ...item })))
    setSelectedId(null)
    setMode('edit')
    notify(`Loaded ${look.title} onto the canvas`)
  }

  function toggleCompareLook(id) {
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= 2) return [current[1], id]
      return [...current, id]
    })
  }

  const total = furniture.reduce((sum, item) => {
    const product = previewProducts.find((entry) => entry.id === item.productId)
    return sum + (product?.price || 0)
  }, 0)

  const currentStep = mode === 'compare' ? 3 : furniture.length > 0 ? 2 : 1
  const comparedLooks = savedLooks.filter((look) => compareIds.includes(look.id))

  return (
    <main className="room-preview-page">
      <header className="rp-heading page-shell">
        <div className="rp-heading-top">
          <div>
            <span className="eyebrow">Room Preview Studio</span>
            <h1>How to preview furniture online</h1>
            <p>Start with your room photo and our products, then use the generated preview to narrow your visual decision.</p>
          </div>
          <div className="rp-mode-pills" role="group" aria-label="Studio mode">
            <button
              type="button"
              className={`rp-mode-pill ${mode === 'edit' ? 'is-active' : ''}`}
              onClick={() => setMode('edit')}
            >
              Arrange Room
            </button>
            <button
              type="button"
              className={`rp-mode-pill ${mode === 'compare' ? 'is-active' : ''}`}
              onClick={generatePreview}
            >
              Generate &amp; Compare
            </button>
          </div>
        </div>

        <ol className="rp-stepper" aria-label="Three steps to preview furniture">
          <li className={`rp-step-card ${currentStep >= 1 ? 'is-active' : ''} ${furniture.length > 0 ? 'is-complete' : ''}`}>
            <span className="rp-step-badge">STEP 1</span>
            <strong>Upload your room</strong>
            <small>Choose a sunlit empty room or upload a clear photo of your real space.</small>
          </li>
          <li className={`rp-step-card ${currentStep >= 2 ? 'is-active' : ''} ${mode === 'compare' ? 'is-complete' : ''}`}>
            <span className="rp-step-badge">STEP 2</span>
            <strong>Add the product</strong>
            <small>Place furniture pieces, switch finish colors, resize &amp; align perspective.</small>
          </li>
          <li className={`rp-step-card ${currentStep === 3 ? 'is-active' : ''}`}>
            <span className="rp-step-badge">STEP 3</span>
            <strong>Generate and compare</strong>
            <small>Slide Before/After and save looks side-by-side to narrow your choice.</small>
          </li>
        </ol>
      </header>

      <div className="rp-workspace page-shell">
        <section className="rp-editor" aria-label="Room photo editor">
          <div className="rp-room-picker">
            <div className="rp-room-options" aria-label="Choose a sample room">
              {sampleRooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  aria-pressed={roomSrc === room.src}
                  className={`rp-room-thumb ${roomSrc === room.src ? 'is-active' : ''}`}
                  onClick={() => chooseRoom(room)}
                >
                  <img src={room.src} alt="" />
                  <span>
                    <strong>{room.name}</strong>
                    <small>{room.tag}</small>
                  </span>
                </button>
              ))}
            </div>
            <label className="rp-upload-button">
              <span>+ Upload your room photo</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={handleRoomUpload} />
            </label>
          </div>

          {roomError && <p className="rp-error" role="alert">{roomError}</p>}

          <div
            className={`rp-stage-shell ${isDragOver ? 'is-drag-over' : ''}`}
            onDragOver={(event) => { event.preventDefault(); setIsDragOver(true) }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleRoomDrop}
          >
            <div
              ref={stageRef}
              className={`rp-stage ${mode === 'compare' ? 'is-compare-mode' : ''}`}
              style={{ aspectRatio: `${roomSize.width} / ${roomSize.height}` }}
              onPointerDown={(event) => {
                if (mode === 'compare') {
                  sliderDragRef.current = true
                  updateSplitFromPointer(event.clientX)
                  return
                }
                setSelectedId(null)
              }}
              onPointerMove={(event) => {
                if (mode === 'compare' && sliderDragRef.current) {
                  updateSplitFromPointer(event.clientX)
                  return
                }
                movePointerAction(event)
              }}
              onPointerUp={() => {
                sliderDragRef.current = false
                endPointerAction()
              }}
              onPointerCancel={() => {
                sliderDragRef.current = false
                endPointerAction()
              }}
              onLostPointerCapture={() => {
                sliderDragRef.current = false
                endPointerAction()
              }}
            >
              <img
                className="rp-room-image"
                src={roomSrc}
                alt={`${roomName} used as the furniture preview background`}
                onLoad={handleRoomLoaded}
                onError={handleRoomError}
              />

              {/* Furnished layer (clipped on right side when in Before/After compare mode) */}
              <div
                className="rp-furnished-layer"
                style={mode === 'compare' ? { clipPath: `inset(0 0 0 ${splitPos}%)` } : undefined}
              >
                {!roomLoading && furniture.map((item) => {
                  const product = previewProducts.find((entry) => entry.id === item.productId)
                  if (!product) return null
                  const cutoutUrl = getCutoutDataUrl(product, item.color)
                  const shadowOpacity = ((item.shadow ?? 75) / 100) * 0.36
                  const tiltScaleY = Math.max(0.74, 1 - Math.abs(item.tilt || 0) * 0.012)
                  const transformString = `translate(-50%, -50%) perspective(900px) rotateX(${item.tilt || 0}deg) rotate(${item.rotation}deg) scaleY(${tiltScaleY})`

                  return (
                    <div
                      key={item.id}
                      className={`rp-placed-item ${selectedId === item.id && mode === 'edit' ? 'is-selected' : ''}`}
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        width: `${item.width}%`,
                        transform: transformString,
                      }}
                      onPointerDown={(event) => startPointerAction(event, item)}
                      onClick={(event) => {
                        if (mode !== 'edit') return
                        event.stopPropagation()
                        setSelectedId(item.id)
                      }}
                      role="group"
                      tabIndex={mode === 'edit' ? 0 : -1}
                      aria-label={`${product.name} in ${item.color}. Drag or use arrow keys to move.`}
                      onKeyDown={(event) => {
                        if (mode === 'edit' && (event.key === 'Enter' || event.key === ' ')) {
                          event.preventDefault()
                          setSelectedId(item.id)
                        }
                      }}
                    >
                      <span
                        className="rp-item-shadow"
                        aria-hidden="true"
                        style={{ background: `rgba(34, 27, 19, ${shadowOpacity.toFixed(2)})` }}
                      />
                      <img
                        src={cutoutUrl}
                        alt=""
                        draggable="false"
                        style={{
                          transform: item.flipped ? 'scaleX(-1)' : undefined,
                          filter: `brightness(${item.lighting ?? 100}%) contrast(102%)`,
                        }}
                      />
                      {selectedId === item.id && mode === 'edit' && (
                        <>
                          <span className="rp-item-badge">{product.dimensions.split('×')[0].trim()}</span>
                          <button
                            type="button"
                            className="rp-resize-handle"
                            aria-label={`Resize ${product.name}`}
                            onPointerDown={(event) => startPointerAction(event, item, 'resize')}
                            onPointerMove={movePointerAction}
                            onPointerUp={endPointerAction}
                            onPointerCancel={endPointerAction}
                          />
                        </>
                      )}
                    </div>
                  )
                })}
              </div>

              {mode === 'edit' && !roomLoading && !furniture.length && (
                <div className="rp-empty-overlay">
                  <div>
                    <strong>Room ready for styling</strong>
                    <span>Pick any piece from the Furniture panel on the right to place it here, or drop your own room photo.</span>
                  </div>
                </div>
              )}

              {mode === 'generating' && (
                <div className="rp-stage-loading rp-generating-overlay" role="status">
                  <span className="rp-spinner" />
                  <strong>Generating Room Preview…</strong>
                  <small>Matching floor perspective, ambient daylight &amp; soft contact shadows</small>
                </div>
              )}

              {mode === 'compare' && (
                <>
                  <div className="rp-compare-badge rp-compare-badge--before">BEFORE · Empty Room</div>
                  <div className="rp-compare-badge rp-compare-badge--after">AFTER · RoomNest Preview</div>
                  <div className="rp-split-line" style={{ left: `${splitPos}%` }} aria-hidden="true">
                    <span className="rp-split-knob">↔</span>
                  </div>
                  <input
                    type="range"
                    className="rp-split-range"
                    min="4"
                    max="96"
                    value={splitPos}
                    aria-label="Compare before and after room preview"
                    onChange={(event) => setSplitPos(Number(event.target.value))}
                  />
                </>
              )}

              {roomLoading && (
                <div className="rp-stage-loading" aria-label="Loading room image">
                  <span className="rp-spinner" />
                  Loading room photo…
                </div>
              )}
            </div>
          </div>

          <div className="rp-stage-actions">
            <div className="rp-stage-meta">
              <span className="rp-stage-caption">{roomName}</span>
              <div className="rp-history-buttons">
                <button type="button" className="rp-icon-pill" onClick={undo} disabled={!roomState.past.length} title="Undo (Ctrl+Z)">↺ Undo</button>
                <button type="button" className="rp-icon-pill" onClick={redo} disabled={!roomState.future.length} title="Redo (Ctrl+Shift+Z)">↻ Redo</button>
                <button type="button" className="rp-icon-pill" onClick={clearFurniture} disabled={!furniture.length}>Clear</button>
              </div>
            </div>
            <div className="rp-primary-actions">
              {mode === 'compare' ? (
                <button type="button" className="button button--outline" onClick={() => setMode('edit')}>Edit placement</button>
              ) : (
                <button type="button" className="button button--dark" onClick={generatePreview} disabled={roomLoading || !furniture.length}>
                  Generate &amp; Compare
                </button>
              )}
              <button type="button" className="button button--outline" onClick={saveLookSnapshot} disabled={roomLoading || saveLoading || !furniture.length}>
                Save look to compare
              </button>
              <button type="button" className="button button--primary" onClick={downloadPreviewPng} disabled={roomLoading || saveLoading || !furniture.length}>
                {saveLoading && <span className="button-spinner" aria-hidden="true" />}
                {saveLoading ? 'Rendering…' : 'Download PNG'}
              </button>
            </div>
          </div>

          {mode === 'edit' && selectedFurniture && selectedProduct && (
            <section className="rp-edit-panel" aria-label={`Edit ${selectedProduct.name}`}>
              <div className="rp-edit-heading">
                <div>
                  <strong>{selectedProduct.name}</strong>
                  <span>{selectedProduct.dimensions} · Finish: <b>{selectedFurniture.color}</b></span>
                </div>
                <div className="rp-edit-head-actions">
                  <Link className="rp-text-button" to={`/product/${selectedProduct.id}`}>View details</Link>
                  <button
                    type="button"
                    className="rp-text-button"
                    onClick={() => {
                      commitFurniture((current) => current.filter((item) => item.id !== selectedId))
                      setSelectedId(null)
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="rp-color-row">
                <span>Finish color</span>
                <div className="rp-swatch-list">
                  {selectedProduct.colors.map((colorName) => (
                    <button
                      key={colorName}
                      type="button"
                      className={`rp-swatch-btn ${selectedFurniture.color === colorName ? 'is-active' : ''}`}
                      onClick={() => updateFurniture(selectedId, { color: colorName })}
                      title={colorName}
                      aria-label={`Set color to ${colorName}`}
                    >
                      <span style={{ background: getColorHex(colorName) }} />
                      <small>{colorName}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rp-sliders-grid">
                <label className="rp-range-control">
                  <span>Size ({Math.round(selectedFurniture.width)}%)</span>
                  <input type="range" min="6" max="85" value={selectedFurniture.width} onChange={(event) => updateFurniture(selectedId, { width: Number(event.target.value) })} />
                </label>
                <label className="rp-range-control">
                  <span>Perspective tilt ({selectedFurniture.tilt || 0}°)</span>
                  <input type="range" min="-18" max="18" value={selectedFurniture.tilt || 0} onChange={(event) => updateFurniture(selectedId, { tilt: Number(event.target.value) })} />
                </label>
                <label className="rp-range-control">
                  <span>Rotate ({selectedFurniture.rotation}°)</span>
                  <input type="range" min="-180" max="180" value={selectedFurniture.rotation} onChange={(event) => updateFurniture(selectedId, { rotation: Number(event.target.value) })} />
                </label>
                <label className="rp-range-control">
                  <span>Lighting match ({selectedFurniture.lighting ?? 100}%)</span>
                  <input type="range" min="75" max="120" value={selectedFurniture.lighting ?? 100} onChange={(event) => updateFurniture(selectedId, { lighting: Number(event.target.value) })} />
                </label>
                <label className="rp-range-control">
                  <span>Floor shadow ({selectedFurniture.shadow ?? 75}%)</span>
                  <input type="range" min="0" max="100" value={selectedFurniture.shadow ?? 75} onChange={(event) => updateFurniture(selectedId, { shadow: Number(event.target.value) })} />
                </label>
              </div>

              <div className="rp-edit-buttons">
                <button type="button" className="button button--outline" onClick={() => updateFurniture(selectedId, { flipped: !selectedFurniture.flipped })}>Flip</button>
                <button type="button" className="button button--outline" onClick={() => moveLayer(selectedId, 'up')}>Bring forward</button>
                <button type="button" className="button button--outline" onClick={() => moveLayer(selectedId, 'down')}>Send back</button>
                <button
                  type="button"
                  className="button button--outline"
                  onClick={() => {
                    if (furniture.length >= maxFurniture) {
                      notify('You can place up to 12 pieces in a room.', 'error')
                      return
                    }
                    const duplicate = clampFurniture({
                      ...selectedFurniture,
                      id: `${selectedFurniture.productId}-${Date.now()}`,
                      x: selectedFurniture.x + 5,
                      y: selectedFurniture.y + 3,
                    }, stageRatio)
                    commitFurniture((current) => [...current, duplicate])
                    setSelectedId(duplicate.id)
                  }}
                >
                  Duplicate
                </button>
              </div>
            </section>
          )}
        </section>

        <aside className="rp-furniture-panel" aria-label="Furniture to place">
          <div className="rp-panel-heading">
            <span className="eyebrow">Step 2 · Add products</span>
            <h2>Furniture Catalog</h2>
            <p>All {previewProducts.length} RoomNest pieces are preview-ready. Click any item to add it to your room.</p>
          </div>
          <label className="rp-search">
            <span className="sr-only">Search furniture</span>
            <input
              type="search"
              placeholder="Search sofa, bed, table, rug..."
              value={catalogQuery}
              onChange={(event) => setCatalogQuery(event.target.value)}
            />
          </label>
          <div className="rp-category-list" aria-label="Filter furniture by category">
            {['All', ...categories].map((item) => (
              <button type="button" key={item} aria-pressed={category === item} className={`rp-category-chip ${category === item ? 'is-active' : ''}`} onClick={() => setCategory(item)}>
                {item}
              </button>
            ))}
          </div>
          <div className="rp-product-list">
            {visibleProducts.map((product) => (
              <button key={product.id} className="rp-product-card" type="button" onClick={() => addFurniture(product)}>
                <img src={product.cutout} alt="" className="rp-product-image" />
                <span className="rp-product-copy">
                  <strong>{product.name}</strong>
                  <small>{product.dimensions}</small>
                  <span>{formatPrice(product.price)}</span>
                </span>
                <span className="rp-product-add" aria-hidden="true">+</span>
              </button>
            ))}
            {!visibleProducts.length && <p className="rp-empty">No furniture matches “{catalogQuery}”.</p>}
          </div>
          <p className="rp-piece-count">{furniture.length} of {maxFurniture} pieces placed · Use arrow keys to nudge</p>
        </aside>
      </div>

      {savedLooks.length > 0 && (
        <section className="rp-compare-section page-shell" aria-label="Compare saved room previews">
          <div className="rp-summary-heading">
            <div>
              <span className="eyebrow">Step 3 · Narrow your visual decision</span>
              <h2>Saved Previews &amp; Side-by-Side Comparison</h2>
            </div>
            <span>{savedLooks.length} saved {savedLooks.length === 1 ? 'look' : 'looks'}</span>
          </div>

          <div className="rp-saved-strip">
            {savedLooks.map((look) => {
              const selected = compareIds.includes(look.id)
              return (
                <article key={look.id} className={`rp-look-card ${selected ? 'is-compared' : ''}`}>
                  <img src={look.thumbnail} alt={look.title} />
                  <div className="rp-look-info">
                    <strong>{look.title}</strong>
                    <small>{look.items.length} pieces · {formatPrice(look.total)}</small>
                    <div className="rp-look-actions">
                      <button type="button" className="rp-icon-pill" onClick={() => toggleCompareLook(look.id)}>
                        {selected ? '✓ Comparing' : 'Compare'}
                      </button>
                      <button type="button" className="rp-icon-pill" onClick={() => loadSavedLook(look)}>Load</button>
                      <button type="button" className="rp-icon-pill" onClick={() => addLookToCart(look.items)}>Buy</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {comparedLooks.length === 2 && (
            <div className="rp-side-by-side">
              {comparedLooks.map((look, index) => (
                <article className="rp-compare-panel" key={look.id}>
                  <div className="rp-compare-panel-head">
                    <span className="eyebrow">Choice {index === 0 ? 'A' : 'B'}</span>
                    <strong>{formatPrice(look.total)}</strong>
                  </div>
                  <img src={look.thumbnail} alt={look.title} />
                  <h3>{look.title}</h3>
                  <p>{look.items.map((item) => previewProducts.find((p) => p.id === item.productId)?.name).filter(Boolean).join(' · ')}</p>
                  <button type="button" className="button button--primary button--wide" onClick={() => addLookToCart(look.items)}>
                    Add Choice {index === 0 ? 'A' : 'B'} to Cart · {formatPrice(look.total)}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="rp-summary page-shell" aria-label="Placed furniture and total">
        <div className="rp-summary-heading">
          <div>
            <span className="eyebrow">Your room, coming together</span>
            <h2>Placed furniture</h2>
          </div>
          <span>{furniture.length} {furniture.length === 1 ? 'piece' : 'pieces'}</span>
        </div>
        {furniture.length ? (
          <>
            <ul className="rp-placed-list">
              {furniture.map((item) => {
                const product = previewProducts.find((entry) => entry.id === item.productId)
                if (!product) return null
                return (
                  <li key={item.id}>
                    <button type="button" className="rp-placed-name" onClick={() => { setMode('edit'); setSelectedId(item.id) }}>
                      {product.name} <small>({item.color})</small>
                    </button>
                    <span>{formatPrice(product.price)}</span>
                    <button
                      type="button"
                      className="rp-remove-link"
                      onClick={() => {
                        commitFurniture((current) => current.filter((entry) => entry.id !== item.id))
                        if (selectedId === item.id) setSelectedId(null)
                      }}
                      aria-label={`Remove ${product.name} from room`}
                    >
                      Remove
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="rp-total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
              <button type="button" className="button button--dark" onClick={() => addLookToCart(furniture)}>
                Add all to cart
              </button>
            </div>
          </>
        ) : (
          <p className="rp-empty">Choose a furniture piece from the catalog above to start arranging your room.</p>
        )}
      </section>
    </main>
  )
}
