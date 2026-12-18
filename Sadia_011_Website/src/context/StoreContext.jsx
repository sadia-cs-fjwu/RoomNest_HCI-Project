import { useEffect, useRef, useState } from 'react'
import { products } from '../data/products'
import { StoreContext } from './store'

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function refreshSavedProducts(key) {
  const saved = readStorage(key, [])
  if (!Array.isArray(saved)) return []
  return saved.map((item) => {
    const currentProduct = products.find((product) => product.id === item.id)
    if (!currentProduct) return item
    return {
      ...item,
      ...currentProduct,
      ...(item.color ? { color: item.color } : {}),
      ...(item.quantity ? { quantity: Math.min(10, item.quantity) } : {}),
    }
  })
}

function readOrders() {
  const savedOrders = readStorage('roomnest-orders', null)
  if (Array.isArray(savedOrders)) return savedOrders
  const previousOrder = readStorage('roomnest-order', null)
  return previousOrder ? [{ status: 'Processing', ...previousOrder }] : []
}

export function StoreProvider({ children }) {
  const [cart, setCartState] = useState(() => refreshSavedProducts('roomnest-cart'))
  const cartRef = useRef(cart)
  const [wishlist, setWishlist] = useState(() => refreshSavedProducts('roomnest-wishlist'))
  const [user, setUser] = useState(() => readStorage('roomnest-user', null))
  const [order, setOrder] = useState(() => readStorage('roomnest-order', null))
  const [orders, setOrders] = useState(readOrders)
  const [addresses, setAddresses] = useState(() => {
    const savedAddresses = readStorage('roomnest-addresses', [])
    return Array.isArray(savedAddresses) ? savedAddresses : []
  })
  const [couponCode, setCouponCode] = useState(() => readStorage('roomnest-coupon', ''))
  const [toasts, setToasts] = useState([])

  useEffect(() => localStorage.setItem('roomnest-cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('roomnest-wishlist', JSON.stringify(wishlist)), [wishlist])
  useEffect(() => {
    if (order) localStorage.setItem('roomnest-order', JSON.stringify(order))
    else localStorage.removeItem('roomnest-order')
  }, [order])
  useEffect(() => localStorage.setItem('roomnest-orders', JSON.stringify(orders)), [orders])
  useEffect(() => localStorage.setItem('roomnest-addresses', JSON.stringify(addresses)), [addresses])
  useEffect(() => localStorage.setItem('roomnest-coupon', JSON.stringify(couponCode)), [couponCode])
  useEffect(() => {
    if (user) localStorage.setItem('roomnest-user', JSON.stringify(user))
    else localStorage.removeItem('roomnest-user')
  }, [user])

  const setCart = (update) => {
    const nextCart = typeof update === 'function' ? update(cartRef.current) : update
    cartRef.current = nextCart
    setCartState(nextCart)
  }

  const notify = (message, tone = 'success', action = null, duration = 3200) => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current, { id, message, tone, action }])
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), duration)
  }

  const addToCart = (product, quantity = 1, color = product.colors[0]) => {
    const current = cartRef.current
    const existing = current.find((item) => item.id === product.id && item.color === color)
    const currentQuantity = existing?.quantity || 0
    const requestedQuantity = Math.max(1, Math.floor(Number(quantity) || 1))
    const addedQuantity = Math.min(requestedQuantity, 10 - currentQuantity)

    if (addedQuantity <= 0) {
      notify('Maximum quantity reached')
      return
    }

    const nextCart = existing
      ? current.map((item) =>
          item.id === product.id && item.color === color
            ? { ...item, quantity: currentQuantity + addedQuantity }
            : item,
        )
      : [...current, { ...product, color, quantity: addedQuantity }]
    setCart(nextCart)
    notify('Added to cart', 'success', {
      label: 'Undo',
      onClick: () => setCart((latest) => {
        const matchingItem = latest.find((item) => item.id === product.id && item.color === color)
        if (!matchingItem) return latest
        const remainingQuantity = matchingItem.quantity - addedQuantity
        return remainingQuantity > 0
          ? latest.map((item) =>
              item.id === product.id && item.color === color
                ? { ...item, quantity: remainingQuantity }
                : item,
            )
          : latest.filter((item) => item.id !== product.id || item.color !== color)
      }),
    }, 5000)
  }

  const toggleWishlist = (product) => {
    const saved = wishlist.some((item) => item.id === product.id)
    setWishlist((current) =>
      saved ? current.filter((item) => item.id !== product.id) : [...current, product],
    )
    notify(saved ? 'Removed from your wishlist' : `${product.name} saved to your wishlist`)
  }

  const moveToCart = (product) => {
    const color = product.colors[0]
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id && item.color === color)
      return existing
        ? current.map((item) =>
            item.id === product.id && item.color === color
              ? { ...item, quantity: Math.min(10, item.quantity + 1) }
              : item,
          )
        : [...current, { ...product, color, quantity: 1 }]
    })
    setWishlist((current) => current.filter((item) => item.id !== product.id))
    notify(`${product.name} moved to your cart`)
  }

  const value = { cart, setCart, wishlist, setWishlist, user, setUser, order, setOrder, orders, setOrders, addresses, setAddresses, couponCode, setCouponCode, notify, addToCart, moveToCart, toggleWishlist }

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div className={`toast toast--${toast.tone}`} key={toast.id} role={toast.tone === 'error' ? 'alert' : 'status'}>
            <span className="toast-check" aria-hidden="true">{toast.tone === 'error' ? '!' : '✓'}</span>
            {toast.message}
            {toast.action && <button className="toast-action" type="button" onClick={() => { toast.action.onClick(); setToasts((current) => current.filter((item) => item.id !== toast.id)) }}>{toast.action.label}</button>}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  )
}
