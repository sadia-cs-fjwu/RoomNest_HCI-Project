import { useEffect, useRef, useState } from 'react'
import './ModelViewer.css'

function ModelViewer({ product, className = '' }) {
  const [viewerState, setViewerState] = useState({ model: null, status: 'loading' })
  const [moduleReady, setModuleReady] = useState(false)
  const [moduleError, setModuleError] = useState(false)
  const viewerRef = useRef(null)
  const viewerStatus = moduleError
    ? 'error'
    : viewerState.model === product?.model
      ? viewerState.status
      : 'loading'

  useEffect(() => {
    let active = true
    import('@google/model-viewer/dist/model-viewer-module.min.js')
      .then(() => {
        if (active) setModuleReady(true)
      })
      .catch(() => {
        if (active) setModuleError(true)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!moduleReady || !viewer) return undefined

    const handleLoad = () => setViewerState({ model: product.model, status: 'ready' })
    const handleError = () => setViewerState({ model: product.model, status: 'error' })
    viewer.addEventListener('load', handleLoad)
    viewer.addEventListener('error', handleError)
    if (viewer.loaded) handleLoad()

    return () => {
      viewer.removeEventListener('load', handleLoad)
      viewer.removeEventListener('error', handleError)
    }
  }, [moduleReady, product?.id, product?.model])

  if (!product?.model) return null

  return (
    <section className={`product-model ${className}`} aria-label={`${product.name} 3D preview`} aria-busy={viewerStatus === 'loading'}>
      <div className="product-model-heading">
        <span className="eyebrow">Explore in 3D</span>
        <strong>{product.name}</strong>
      </div>
      <div className="product-model-canvas">
        {viewerStatus === 'error'
          ? <p className="product-model-error" role="alert">The 3D viewer could not load. Please refresh and try again.</p>
          : moduleReady && <model-viewer
              ref={viewerRef}
              key={product.id}
              src={product.model}
              alt={`3D model of ${product.name}`}
              camera-controls
              ar
              ar-modes="webxr scene-viewer quick-look"
              ar-scale="fixed"
              environment-image="neutral"
              exposure="1"
              shadow-intensity="1"
              shadow-softness="0.85"
              interaction-prompt="none"
              loading="eager"
              style={{ visibility: viewerStatus === 'ready' ? 'visible' : 'hidden' }}
            >
              <button className="product-ar-button" slot="ar-button" type="button">
                View in your room (AR)
              </button>
            </model-viewer>}
        {viewerStatus === 'loading' && <div className="product-model-loading" role="status"><span className="loading-spinner" aria-hidden="true" />Loading 3D preview...</div>}
      </div>
      <p className="product-model-help">Drag to rotate. Pinch or scroll to zoom.</p>
      <p className="product-model-fallback">Open this page on your phone to place it in your room</p>
    </section>
  )
}

export default ModelViewer
