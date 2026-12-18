import { useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { categories, products } from './data/products'
import { StoreProvider } from './context/StoreContext'
import { useStore } from './context/store'
import { formatPrice } from './utils/formatPrice'
import RoomPreview from './RoomPreview'
import ModelViewer from './ModelViewer'
import StoreImage from './StoreImage'
import { getColorHex, getCutoutDataUrl } from './utils/cutoutStudio'
import './App.css'

const iconPaths = {
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
  heart: <path d="M20.8 8.8c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.8 2.4Z" />,
  bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.5-3.1 3.2-5 7-5s6.5 1.9 7 5" /></>,
  arrow: <><path d="M4 12h16" /><path d="m13 5 7 7-7 7" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  minus: <path d="M5 12h14" />,
}

function Icon({ name, size = 20 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  )
}

function Header() {
  const { cart, wishlist, user } = useStore()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const searchInputRef = useRef(null)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  useEffect(() => {
    if (mobileSearchOpen) searchInputRef.current?.focus()
  }, [mobileSearchOpen])
  const [query, setQuery] = useState('')
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const wishlistCount = wishlist.length
  const normalizedQuery = query.trim().toLowerCase()
  const productSuggestions = normalizedQuery
    ? products.filter((product) => product.name.toLowerCase().includes(normalizedQuery)).slice(0, 5)
    : []
  const categorySuggestions = normalizedQuery
    ? categories.filter((category) => category.toLowerCase().includes(normalizedQuery)).slice(0, 3)
    : []

  function submitSearch(event) {
    event.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    setSuggestionsOpen(false)
    setMobileSearchOpen(false)
  }

  function openProduct(product) {
    navigate(`/product/${product.id}`)
    setSuggestionsOpen(false)
    setMobileSearchOpen(false)
  }

  function openCategory(category) {
    navigate(`/search?q=${encodeURIComponent(category)}&category=${encodeURIComponent(category)}`)
    setSuggestionsOpen(false)
    setMobileSearchOpen(false)
  }

  return (
    <header className="site-header">
      <div className="announcement">A little more home, in every room. <span>Free delivery in Rawalpindi, Islamabad and Lahore</span></div>
      <div className="header-main page-shell">
        <button className="icon-button mobile-menu" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => { setMenuOpen(!menuOpen); setMobileSearchOpen(false) }}>
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <Link className="brand" to="/" aria-label="RoomNest home">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>roomnest<span className="brand-period">.</span></span>
        </Link>
        <nav className={`main-nav ${menuOpen ? 'main-nav--open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end onClick={() => { setMenuOpen(false); setMobileSearchOpen(false) }}>Home</NavLink>
          <NavLink to="/shop" onClick={() => { setMenuOpen(false); setMobileSearchOpen(false) }}>Shop</NavLink>
          <NavLink to="/room-preview" onClick={() => { setMenuOpen(false); setMobileSearchOpen(false) }}>Room Preview</NavLink>
          <NavLink to="/for-business" onClick={() => { setMenuOpen(false); setMobileSearchOpen(false) }}>For Business</NavLink>
          <NavLink to="/contact" onClick={() => { setMenuOpen(false); setMobileSearchOpen(false) }}>Contact</NavLink>
        </nav>
        <div className="header-actions">
          <form className={`search-form ${mobileSearchOpen ? 'search-form--open' : ''}`} role="search" onSubmit={submitSearch}>
            <label className="search-form-label" htmlFor="site-search">Search products</label>
            <input id="site-search" ref={searchInputRef} value={query} onChange={(event) => { setQuery(event.target.value); setSuggestionsOpen(true) }} onFocus={() => setSuggestionsOpen(true)} onBlur={() => setSuggestionsOpen(false)} onKeyDown={(event) => { if (event.key === 'Escape') setSuggestionsOpen(false) }} placeholder="Search furniture..." autoComplete="off" aria-expanded={suggestionsOpen && Boolean(normalizedQuery)} aria-controls="search-suggestions" />
            <button
              type="button"
              className="icon-button"
              aria-label={mobileSearchOpen ? 'Submit search' : 'Open search'}
              onClick={(event) => {
                if (window.matchMedia('(max-width: 820px)').matches && !mobileSearchOpen) {
                  setMobileSearchOpen(true)
                  return
                }
                event.currentTarget.form?.requestSubmit()
              }}
            ><Icon name="search" /></button>
            {suggestionsOpen && normalizedQuery && <div className="search-suggestions" id="search-suggestions" role="listbox" aria-label="Search suggestions">
              {categorySuggestions.map((category) => <button key={category} className="search-suggestion search-suggestion--category" type="button" role="option" onMouseDown={(event) => event.preventDefault()} onClick={() => openCategory(category)}><span className="suggestion-type">CATEGORY</span><strong>{category}</strong><Icon name="arrow" size={15} /></button>)}
              {productSuggestions.map((product) => <button key={product.id} className="search-suggestion" type="button" role="option" onMouseDown={(event) => event.preventDefault()} onClick={() => openProduct(product)}><StoreImage src={product.image} alt={product.name} /><span><strong>{product.name}</strong><small>{formatPrice(product.price)}</small></span><Icon name="arrow" size={15} /></button>)}
              {!categorySuggestions.length && !productSuggestions.length && <span className="suggestions-empty">No quick matches. Press Enter to search all products.</span>}
              <button className="suggestions-all" type="submit">See all results for “{query.trim()}” <Icon name="arrow" size={15} /></button>
            </div>}
          </form>
          <Link className="header-icon-link" to="/wishlist" aria-label={`Wishlist, ${wishlistCount} items`}><Icon name="heart" />{wishlistCount > 0 && <span className="count-badge count-badge--soft">{wishlistCount}</span>}</Link>
          <Link className="header-icon-link cart-link" to="/cart" aria-label={`Cart, ${cartCount} items`}><Icon name="bag" />{cartCount > 0 && <span className="count-badge">{cartCount}</span>}</Link>
          {user ? <div className="user-menu">
            <button className="profile-link profile-menu-trigger" type="button" aria-label="Profile menu" aria-expanded={profileMenuOpen} aria-haspopup="true" onClick={() => setProfileMenuOpen((open) => !open)}><Icon name="user" /><span>Profile</span><span aria-hidden="true">⌄</span></button>
            {profileMenuOpen && <div className="user-menu-panel" aria-label="Profile navigation">
              <NavLink to="/profile?tab=settings" onClick={() => setProfileMenuOpen(false)}>Account settings</NavLink>
              <NavLink to="/profile?tab=orders" onClick={() => setProfileMenuOpen(false)}>My Orders</NavLink>
              <NavLink to="/profile?tab=addresses" onClick={() => setProfileMenuOpen(false)}>Saved Addresses</NavLink>
            </div>}
          </div> : <Link className="profile-link" to="/login"><Icon name="user" /><span>Log in</span></Link>}
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-shell footer-grid">
        <div className="footer-brand">
          <Link className="brand brand--footer" to="/"><span className="brand-mark" aria-hidden="true"><span /></span><span>roomnest<span className="brand-period">.</span></span></Link>
          <p>Furniture for the life you live at home.</p>
        </div>
        <div><h3>Explore</h3><Link to="/shop">Shop all</Link><Link to="/room-preview">Room Preview</Link><Link to="/for-business">For Business</Link><Link to="/contact">Contact</Link></div>
        <div><h3>Need a hand?</h3><Link to="/profile">Your account</Link><Link to="/cart">Your cart</Link><Link to="/wishlist">Wishlist</Link><Link to="/contact">Contact us</Link></div>
        <div className="footer-note"><p>Thoughtful pieces.<br />A home that feels like you.</p><span>© 2025 RoomNest Studio</span></div>
      </div>
      <div className="footer-bottom page-shell"><span>Made for living well.</span><span>Designed with care · Built to last</span></div>
    </footer>
  )
}

function ProductCard({ product, index = 0 }) {
  const { addToCart, toggleWishlist, wishlist } = useStore()
  const saved = wishlist.some((item) => item.id === product.id)
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}>
          <StoreImage src={product.image} alt={product.name} loading={index > 3 ? 'lazy' : 'eager'} />
        </Link>
        <button className={`wishlist-button ${saved ? 'is-saved' : ''}`} type="button" aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} onClick={() => toggleWishlist(product)}>
          <Icon name="heart" />
        </button>
        <span className="product-tag">{product.category}</span>
        {product.originalPrice && <span className="sale-badge">{Math.round((1 - product.price / product.originalPrice) * 100)}% off</span>}
      </div>
      <div className="product-card-info">
        <div className="product-card-title"><Link to={`/product/${product.id}`}>{product.name}</Link><span className="rating"><span aria-hidden="true">★</span> {product.rating}</span></div>
        <div className="product-card-bottom"><span className="product-prices"><span className="price">{formatPrice(product.price)}</span>{product.originalPrice && <del className="old-price">{formatPrice(product.originalPrice)}</del>}</span><button type="button" className="quick-add" onClick={() => addToCart(product)} aria-label={`Add ${product.name} to cart`}><Icon name="plus" size={18} /></button></div>
      </div>
    </article>
  )
}

function Home() {
  const featured = products.filter((product) => ['sofa-01', 'table-02', 'chair-01', 'decor-02'].includes(product.id))
  const categoryImages = [
    { name: 'Sofas', image: '/products/sofa-02.jpg' },
    { name: 'Beds', image: '/products/bed-01.jpg' },
    { name: 'Tables', image: '/products/table-01.jpg' },
    { name: 'Chairs', image: '/products/chair-02.jpg' },
    { name: 'Storage', image: '/products/storage-01.jpg' },
    { name: 'Decor', image: '/products/decor-01.jpg' },
  ]
  return (
    <main>
      <section className="hero-section page-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> A softer place to land</div>
          <h1>Make room<br />for <em>feeling</em> home.</h1>
          <p>Thoughtfully made furniture for the little moments that make a place yours.</p>
          <div className="hero-buttons"><Link className="button button--primary" to="/shop">Shop the collection <Icon name="arrow" size={18} /></Link><Link className="text-link" to="/room-preview">See it in your space <Icon name="arrow" size={17} /></Link></div>
          <div className="hero-proof"><div className="avatar-stack"><span>S</span><span>A</span><span>H</span></div><p><strong>Loved in 12,000+ homes</strong><br />Thoughtful design, everyday comfort.</p></div>
        </div>
        <div className="hero-visual">
          <img src="/editorial/hero-living.jpg" alt="Warm living room with a comfortable sofa and soft natural light" />
          <div className="hero-image-note"><span className="note-dot" /><span>THE SUNDAY SOFA</span><strong>Made for slow days</strong></div>
          <div className="hero-side-caption">THE ART OF FEELING AT HOME · NO. 01</div>
        </div>
        <div className="hero-number">01 <span>/</span> 04</div>
      </section>

      <section className="category-section page-shell">
        <div className="section-heading"><div><span className="eyebrow">Find your starting point</span><h2>A room of your own.</h2></div><Link className="text-link" to="/shop">Shop all furniture <Icon name="arrow" size={17} /></Link></div>
        <div className="category-grid">{categoryImages.map((category) => (
          <Link className="category-card" to={`/shop?category=${encodeURIComponent(category.name)}`} key={category.name}>
            <img src={category.image} alt={`${category.name} furniture`} loading="lazy" />
            <span className="category-card-label"><span>{category.name}</span><Icon name="arrow" size={17} /></span>
          </Link>
        ))}</div>
      </section>

      <section className="featured-section">
        <div className="page-shell">
          <div className="section-heading"><div><span className="eyebrow">Made for everyday rituals</span><h2>Pieces to come home to.</h2></div><Link className="text-link" to="/shop">Explore the collection <Icon name="arrow" size={17} /></Link></div>
          <div className="product-grid product-grid--featured">{featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
        </div>
      </section>
      <section className="preview-banner page-shell">
        <div className="preview-banner-image"><img src="/editorial/preview-banner.jpg" alt="A calm, sunlit living room interior" /></div>
        <div className="preview-banner-copy">
          <span className="eyebrow">A little room to imagine</span>
          <h2>See how it feels<br />before it arrives.</h2>
          <p>Start with your room photo and our products, then use the generated preview to narrow your visual decision.</p>
          <ol className="home-preview-steps">
            <li><span>STEP 1</span><strong>Upload your room</strong></li>
            <li><span>STEP 2</span><strong>Add the product</strong></li>
            <li><span>STEP 3</span><strong>Generate &amp; compare</strong></li>
          </ol>
          <Link className="button button--dark" to="/room-preview">Try Room Preview <Icon name="arrow" size={18} /></Link>
        </div>
      </section>
      <section className="promise-strip page-shell"><div><span>01</span><p><strong>Made to last</strong><br />Thoughtful materials, considered details.</p></div><div><span>02</span><p><strong>Easy, always</strong><br />Delivery that works around your life.</p></div><div><span>03</span><p><strong>Home, your way</strong><br />Pieces made to make your own.</p></div></section>
    </main>
  )
}

function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategory = searchParams.get('category') || 'All'
  const sortBy = searchParams.get('sort') || 'featured'
  const visibleProducts = useMemo(() => {
    const filtered = selectedCategory === 'All' ? [...products] : products.filter((product) => product.category === selectedCategory)
    if (sortBy === 'price-low') filtered.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') filtered.sort((a, b) => b.price - a.price)
    if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating)
    return filtered
  }, [selectedCategory, sortBy])
  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value === 'All' || value === 'featured') next.delete(key)
    else next.set(key, value)
    setSearchParams(next)
  }
  return (
    <main className="page-shell shop-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Shop</span></div>
      <div className="shop-title"><div><span className="eyebrow">A good place to begin</span><h1>Shop the collection.</h1><p>Considered pieces for all the ways you live at home.</p></div><div className="shop-count">{visibleProducts.length} pieces</div></div>
      <div className="shop-controls">
        <div className="filter-list" aria-label="Filter by category">{['All', ...categories].map((category) => <button key={category} className={`filter-chip ${selectedCategory === category ? 'is-active' : ''}`} type="button" onClick={() => updateParam('category', category)}>{category}</button>)}</div>
        <label className="sort-control">Sort by <select value={sortBy} onChange={(event) => updateParam('sort', event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label>
      </div>
      <div className="product-grid">{visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
    </main>
  )
}

function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || 'All'
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const color = searchParams.get('color') || 'All'
  const rating = searchParams.get('rating') || '0'
  const sortBy = searchParams.get('sort') || 'relevance'
  const colors = [...new Set(products.flatMap((product) => product.colors))].sort()

  const resultProducts = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = products.filter((product) => {
      const searchable = `${product.name} ${product.category} ${product.description} ${product.material}`.toLowerCase()
      return (!needle || searchable.includes(needle))
        && (category === 'All' || product.category === category)
        && (!minPrice || product.price >= Number(minPrice))
        && (!maxPrice || product.price <= Number(maxPrice))
        && (color === 'All' || product.colors.includes(color))
        && product.rating >= Number(rating)
    })
    if (sortBy === 'price-low') filtered.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') filtered.sort((a, b) => b.price - a.price)
    if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating)
    if (sortBy === 'reviews') filtered.sort((a, b) => b.reviewCount - a.reviewCount)
    return filtered
  }, [query, category, minPrice, maxPrice, color, rating, sortBy])

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'All' || (key === 'rating' && value === '0') || (key === 'sort' && value === 'relevance')) next.delete(key)
    else next.set(key, value)
    setSearchParams(next)
  }

  function clearFilters() {
    setSearchParams(query ? { q: query } : {})
  }

  return (
    <main className="page-shell search-results-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Search</span></div>
      <div className="shop-title"><div><span className="eyebrow">A good place to begin</span><h1>{query ? `Results for “${query}”` : 'Find your piece.'}</h1><p>Thoughtful furniture for the way you live at home.</p></div><div className="shop-count">{resultProducts.length} {resultProducts.length === 1 ? 'result' : 'results'}</div></div>
      <div className="search-results-toolbar">
        <span className="result-count">{resultProducts.length} {resultProducts.length === 1 ? 'piece' : 'pieces'} found</span>
        <label className="sort-control">Sort by <select value={sortBy} onChange={(event) => updateFilter('sort', event.target.value)}><option value="relevance">Relevance</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Highest rated</option><option value="reviews">Most reviewed</option></select></label>
      </div>
      <div className="search-results-layout">
        <aside className="search-filter-panel" aria-label="Filter search results">
          <div className="filter-panel-title"><h2>Refine your search</h2><button type="button" onClick={clearFilters}>Clear all</button></div>
          <label className="filter-field">Category<select value={category} onChange={(event) => updateFilter('category', event.target.value)}><option>All</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <fieldset className="price-filter"><legend>Price range (PKR)</legend><div><label><span>Minimum</span><input type="number" min="0" inputMode="numeric" placeholder="Min" value={minPrice} onChange={(event) => updateFilter('minPrice', event.target.value)} /></label><span>to</span><label><span>Maximum</span><input type="number" min="0" inputMode="numeric" placeholder="Max" value={maxPrice} onChange={(event) => updateFilter('maxPrice', event.target.value)} /></label></div><small>Current range: {minPrice ? formatPrice(Number(minPrice)) : formatPrice(0)} – {maxPrice ? formatPrice(Number(maxPrice)) : 'No limit'}</small></fieldset>
          <label className="filter-field">Color<select value={color} onChange={(event) => updateFilter('color', event.target.value)}><option>All</option>{colors.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="filter-field">Minimum rating<select value={rating} onChange={(event) => updateFilter('rating', event.target.value)}><option value="0">Any rating</option><option value="4">4 stars & up</option><option value="4.5">4.5 stars & up</option><option value="4.8">4.8 stars & up</option></select></label>
        </aside>
        <section className="search-results-content" aria-live="polite">
          {resultProducts.length
            ? <div className="product-grid">{resultProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
            : <div className="no-results"><span className="eyebrow">Let’s try another way</span><h2>No results found</h2><p>We couldn’t find a match for “{query}”. Try a broader search, clear a filter, or browse one of these categories.</p><button className="button button--outline" type="button" onClick={clearFilters}>Clear filters</button><div className="no-results-categories">{categories.map((item) => <Link className="filter-chip" key={item} to={`/shop?category=${encodeURIComponent(item)}`}>{item}</Link>)}</div></div>}
        </section>
      </div>
    </main>
  )
}

function ProductDetails() {
  const { id } = useParams()
  const product = products.find((item) => item.id === id)
  const { addToCart, toggleWishlist, wishlist } = useStore()
  const [selectionState, setSelectionState] = useState(null)
  if (!product) return <main className="page-shell empty-state"><span className="eyebrow">A little mix-up</span><h1>We couldn't find that piece.</h1><Link className="button button--primary" to="/shop">Back to the shop</Link></main>
  const selection = selectionState?.productId === id
    ? selectionState
    : { productId: id, color: product.colors[0], quantity: 1, imageIndex: 0 }
  const saved = wishlist.some((item) => item.id === product.id)
  const studioCutoutUrl = getCutoutDataUrl(product, selection.color)
  const galleryViews = [
    { key: 'photo', label: 'Lifestyle photo' },
    { key: 'studio', label: `Studio view · ${selection.color}` },
    { key: 'dimensions', label: 'Dimensions & finish' },
  ]
  return (
    <main className="page-shell detail-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span></div>
      <div className="detail-layout">
        <div className="detail-gallery">
          <div className="detail-main-image">
            {selection.imageIndex === 0 && <StoreImage src={product.image} alt={`${product.name} lifestyle photograph`} />}
            {selection.imageIndex === 1 && (
              <div className="detail-studio-view">
                <span className="eyebrow">Finish · {selection.color}</span>
                <img src={studioCutoutUrl} alt={`${product.name} studio cutout in ${selection.color}`} />
                <small>Switch colors on the right to preview this silhouette in another finish</small>
              </div>
            )}
            {selection.imageIndex === 2 && (
              <div className="detail-spec-view">
                <span className="eyebrow">Specification sheet</span>
                <h3>{product.name}</h3>
                <div className="spec-blueprint-box">
                  <span>Dimensions</span>
                  <strong>{product.dimensions}</strong>
                </div>
                <div className="spec-blueprint-grid">
                  <div><span>Material</span><strong>{product.material}</strong></div>
                  <div><span>Available finishes</span><strong>{product.colors.join(' · ')}</strong></div>
                  <div><span>Delivery window</span><strong>{product.deliveryDays}–{product.deliveryDays + 2} days</strong></div>
                </div>
              </div>
            )}
            {product.originalPrice && <span className="sale-badge detail-sale-badge">{Math.round((1 - product.price / product.originalPrice) * 100)}% off</span>}
          </div>
          <div className="detail-thumbnails">
            {galleryViews.map((view, index) => (
              <button
                key={view.key}
                type="button"
                className={`detail-thumbnail ${selection.imageIndex === index ? 'is-selected' : ''}`}
                onClick={() => setSelectionState({ ...selection, imageIndex: index })}
                aria-label={`View ${product.name}, ${view.label}`}
              >
                {index === 0 && <StoreImage src={product.image} alt="" />}
                {index === 1 && <img src={studioCutoutUrl} alt="" className="detail-thumb-cutout" />}
                {index === 2 && <span className="detail-thumb-spec">SPEC</span>}
              </button>
            ))}
            <div className="image-caption">{galleryViews[selection.imageIndex]?.label}</div>
          </div>
          {product.model && <ModelViewer product={product} />}
        </div>
        <section className="detail-info">
          <span className="eyebrow">{product.category} · RoomNest Pakistan</span><h1>{product.name}</h1><div className="detail-rating"><span aria-hidden="true">★★★★★</span> {product.rating} <span className="review-note">· {product.reviewCount} reviews</span></div>
          <div className="detail-price-row"><p className="detail-price">{formatPrice(product.price)}</p>{product.originalPrice && <del className="old-price detail-old-price">{formatPrice(product.originalPrice)}</del>}</div>
          <p className="detail-description">{product.description}</p>
          <div className="detail-divider" />
          <div className="option-label"><span>Color</span><strong>{selection.color}</strong></div>
          <div className="color-options">{product.colors.map((option) => <button key={option} type="button" className={`color-swatch ${selection.color === option ? 'is-selected' : ''}`} onClick={() => setSelectionState({ ...selection, color: option })} aria-label={`Choose ${option}`} title={option}><span style={{ background: getColorHex(option) }} /></button>)}</div>
          <div className="quantity-row"><span>Quantity</span><div className="quantity-control"><button type="button" aria-label="Decrease quantity" disabled={selection.quantity <= 1} onClick={() => setSelectionState({ ...selection, quantity: selection.quantity - 1 })}><Icon name="minus" size={16} /></button><span>{selection.quantity}</span><button type="button" aria-label="Increase quantity" disabled={selection.quantity >= 10} onClick={() => setSelectionState({ ...selection, quantity: Math.min(10, selection.quantity + 1) })}><Icon name="plus" size={16} /></button></div></div>
          <p className={`stock-status ${product.stockStatus === 'Low stock' ? 'stock-status--low' : ''}`}>{product.stockStatus}</p>
          <div className="detail-actions"><button className="button button--primary button--wide" type="button" onClick={() => addToCart(product, selection.quantity, selection.color)}>Add to cart · {formatPrice(product.price * selection.quantity)}</button><button className={`button button--outline button--wide ${saved ? 'is-saved' : ''}`} type="button" onClick={() => toggleWishlist(product)}><Icon name="heart" size={19} />{saved ? 'Saved to wishlist' : 'Add to wishlist'}</button></div>
          <Link className="preview-link" to={`/room-preview?product=${product.id}&color=${encodeURIComponent(selection.color)}`}><span className="preview-link-icon">✳</span><span><strong>Curious how it looks in your room?</strong><br />Try {selection.color} finish in Room Preview <Icon name="arrow" size={15} /></span></Link>
          <div className="specs"><div><span>Material</span><strong>{product.material}</strong></div><div><span>Dimensions</span><strong>{product.dimensions}</strong></div><div><span>Delivery estimate</span><strong>{product.deliveryDays}–{product.deliveryDays + 2} days</strong></div><div><span>Our promise</span><strong>Made thoughtfully, built to last</strong></div></div>
        </section>
      </div>
    </main>
  )
}

function AuthPage({ mode }) {
  const signup = mode === 'signup'
  const [showPassword, setShowPassword] = useState(false)
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const { setUser, notify } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const requestedDestination = location.state?.from?.pathname || location.state?.from || new URLSearchParams(location.search).get('redirect')
  const redirectTo = typeof requestedDestination === 'string' && requestedDestination.startsWith('/') && !requestedDestination.startsWith('//')
    ? requestedDestination
    : '/'
  const change = (field) => (event) => {
    const value = event.target.value
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }
  function submit(event) {
    event.preventDefault()
    const next = {}
    if (signup && values.name.trim().length < 2) next.name = 'Please enter your name (at least 2 characters).'
    const normalizedEmail = values.email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) next.email = 'Enter a valid email address, like name@example.com.'
    if (values.password.length < 8) next.password = 'Use at least 8 characters for your password.'
    if (signup && values.confirm !== values.password) next.confirm = 'Your passwords do not match.'
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    const name = signup ? values.name.trim() : normalizedEmail.split('@')[0]
    setUser({ name, email: normalizedEmail })
    notify(signup ? 'Your RoomNest account is ready' : 'Welcome back to RoomNest')
    navigate(redirectTo, { replace: true })
  }
  return (
    <main className="auth-page">
      <div className="auth-visual"><img src="/editorial/hero-living.jpg" alt="A welcoming living room with soft natural textures" /><div className="auth-visual-quote"><span>“</span><p>Home is less about what you have,<br />and more about how it feels.</p><small>THE ROOMNEST WAY</small></div></div>
      <section className="auth-panel"><div className="auth-form-wrap"><span className="eyebrow">{signup ? 'A home for your favorites' : 'Good to have you back'}</span><h1>{signup ? 'Make yourself at home.' : 'Welcome back.'}</h1><p className="auth-intro">{signup ? 'Create an account to save pieces you love and make your space yours.' : 'Sign in to pick up right where you left off.'}</p>
        <form className="auth-form" onSubmit={submit} noValidate>
          {signup && <div className="form-field"><label htmlFor="name">Your name</label><input id="name" autoComplete="name" value={values.name} onChange={change('name')} placeholder="First and last name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />{errors.name && <span className="field-error" id="name-error" role="alert">{errors.name}</span>}</div>}
          <div className="form-field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" value={values.email} onChange={change('email')} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />{errors.email && <span className="field-error" id="email-error" role="alert">{errors.email}</span>}</div>
          <div className="form-field"><label htmlFor="password">Password</label><div className="password-input"><input id="password" type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} value={values.password} onChange={change('password')} placeholder="At least 8 characters" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined} /><button type="button" className="show-password" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></div>{errors.password && <span className="field-error" id="password-error" role="alert">{errors.password}</span>}</div>
          {signup && <div className="form-field"><label htmlFor="confirm">Confirm password</label><input id="confirm" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={values.confirm} onChange={change('confirm')} placeholder="Enter your password again" aria-invalid={Boolean(errors.confirm)} aria-describedby={errors.confirm ? 'confirm-error' : undefined} />{errors.confirm && <span className="field-error" id="confirm-error" role="alert">{errors.confirm}</span>}</div>}
          <button className="button button--primary button--wide auth-submit" type="submit">{signup ? 'Create account' : 'Log in'} <Icon name="arrow" size={18} /></button>
        </form>
        <p className="auth-switch">{signup ? 'Already have an account?' : 'New to RoomNest?'} <Link to={signup ? '/login' : '/signup'} state={location.state}>{signup ? 'Log in' : 'Create an account'}</Link></p>
        {!signup && (
          <button
            type="button"
            className="demo-fill-btn"
            onClick={() => {
              setValues({ name: '', email: 'sadia.ali@roomnest.pk', password: 'password123', confirm: '' })
              setErrors({})
            }}
          >
            Fill demo account (sadia.ali@roomnest.pk)
          </button>
        )}
        <p className="demo-note">This project uses a local demo sign-in. Your password is never saved.</p>
      </div></section>
    </main>
  )
}

function CartPage() {
  const { cart, setCart, notify, couponCode, setCouponCode } = useStore()
  const [couponInput, setCouponInput] = useState(couponCode)
  const [couponError, setCouponError] = useState('')
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const deliveryFee = 2500
  const discount = couponCode === 'ROOM10' ? Math.round(subtotal * 0.1) : 0
  const total = subtotal + deliveryFee - discount
  function changeQuantity(item, amount) {
    setCart((current) =>
      current.map((cartItem) =>
        cartItem.id === item.id && cartItem.color === item.color
          ? { ...cartItem, quantity: Math.min(10, Math.max(1, cartItem.quantity + amount)) }
          : cartItem,
      ),
    )
  }
  function removeItem(item) {
    setCart((current) => current.filter((cartItem) => !(cartItem.id === item.id && cartItem.color === item.color)))
    notify(`${item.name} removed from your cart`, 'success', {
      label: 'Undo',
      onClick: () => setCart((current) => {
        const existing = current.find((cartItem) => cartItem.id === item.id && cartItem.color === item.color)
        if (existing) {
          return current.map((cartItem) =>
            cartItem.id === item.id && cartItem.color === item.color
              ? { ...cartItem, quantity: Math.min(10, cartItem.quantity + item.quantity) }
              : cartItem,
          )
        }
        return [...current, item]
      }),
    }, 5000)
  }
  function clearCart() {
    if (!window.confirm('Clear all items from your cart?')) return
    const previousCart = cart.map((item) => ({ ...item }))
    setCart([])
    notify('Cart cleared', 'success', {
      label: 'Undo',
      onClick: () => setCart((current) => previousCart.reduce((restored, item) => {
        const existing = restored.find((cartItem) => cartItem.id === item.id && cartItem.color === item.color)
        if (existing) {
          return restored.map((cartItem) =>
            cartItem.id === item.id && cartItem.color === item.color
              ? { ...cartItem, quantity: Math.min(10, cartItem.quantity + item.quantity) }
              : cartItem,
          )
        }
        return [...restored, item]
      }, [...current])),
    }, 5000)
  }
  function applyCoupon(event) {
    event.preventDefault()
    const code = couponInput.trim().toUpperCase()
    if (code !== 'ROOM10') {
      setCouponError(code ? 'That code isn’t valid. Try ROOM10.' : 'Enter a coupon code first.')
      return
    }
    setCouponCode(code)
    setCouponInput(code)
    setCouponError('')
    notify('ROOM10 applied — 10% off your items')
  }
  if (!cart.length) {
    return <main className="page-shell empty-state"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Your cart</span></div><span className="eyebrow">Nothing in your cart just yet</span><h1>Your next favourite is waiting.</h1><p className="empty-description">Explore furniture thoughtfully made for Pakistani homes.</p><Link className="button button--primary" to="/shop">Browse the collection <Icon name="arrow" size={18} /></Link></main>
  }
  return (
    <main className="page-shell commerce-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Your cart</span></div>
      <div className="commerce-heading"><div><span className="eyebrow">Pieces picked for your home</span><h1>Your cart.</h1></div><span>{cart.reduce((total, item) => total + item.quantity, 0)} items</span></div>
      <div className="commerce-layout">
        <section className="cart-items" aria-label="Cart items">
          {cart.map((item) => (
            <article className="cart-item" key={`${item.id}-${item.color}`}>
              <Link to={`/product/${item.id}`} className="cart-item-image"><StoreImage src={item.image} alt={item.name} /></Link>
              <div className="cart-item-info"><span className="eyebrow">{item.category}</span><Link className="cart-item-name" to={`/product/${item.id}`}>{item.name}</Link><span className="cart-item-meta">{item.color || item.colors[0]} · {item.stockStatus || 'In stock'}</span><div className="quantity-control"><button type="button" aria-label={`Decrease ${item.name} quantity`} disabled={item.quantity <= 1} onClick={() => changeQuantity(item, -1)}><Icon name="minus" size={15} /></button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${item.name} quantity`} disabled={item.quantity >= 10} onClick={() => changeQuantity(item, 1)}><Icon name="plus" size={15} /></button></div><button className="remove-item" type="button" onClick={() => removeItem(item)}>Remove</button></div>
              <div className="cart-item-price"><strong>{formatPrice(item.price * item.quantity)}</strong>{item.originalPrice && <del>{formatPrice(item.originalPrice * item.quantity)}</del>}</div>
            </article>
          ))}
          <div className="cart-clear-actions">
            <button className="button button--outline" type="button" onClick={clearCart}>Clear cart</button>
          </div>
          <div className="delivery-promise"><span aria-hidden="true">✦</span> Free delivery in Rawalpindi, Islamabad and Lahore.</div>
          <form className="coupon-form" onSubmit={applyCoupon} noValidate>
            <label htmlFor="coupon-code">Have a coupon?</label>
            <div><input id="coupon-code" value={couponInput} onChange={(event) => { setCouponInput(event.target.value); setCouponError('') }} placeholder="Enter code" aria-invalid={Boolean(couponError)} /><button className="button button--outline" type="submit">{couponCode === 'ROOM10' ? 'Applied' : 'Apply'}</button></div>
            {couponError && <span className="field-error" role="alert">{couponError}</span>}
            {couponCode === 'ROOM10' && !couponError && <span className="coupon-success">ROOM10 applied: 10% off your items.</span>}
          </form>
        </section>
        <aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div><div><span>Delivery fee (estimate)</span><strong>{formatPrice(deliveryFee)}</strong></div>{discount > 0 && <div className="discount-line"><span>ROOM10 discount</span><strong>−{formatPrice(discount)}</strong></div>}<div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div><Link className="button button--primary button--wide" to="/checkout">Proceed to Checkout <Icon name="arrow" size={17} /></Link><p>Free delivery in Rawalpindi, Islamabad and Lahore; applied at checkout.</p></aside>
      </div>
    </main>
  )
}

function WishlistPage() {
  const { wishlist, setWishlist, moveToCart, notify } = useStore()
  return (
    <main className="page-shell commerce-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Wishlist</span></div>
      <div className="commerce-heading"><div><span className="eyebrow">Good things to come home to</span><h1>Your wishlist.</h1></div><span>{wishlist.length} saved {wishlist.length === 1 ? 'piece' : 'pieces'}</span></div>
      {wishlist.length
        ? <div className="wishlist-product-grid">{wishlist.map((product) => <article className="wishlist-product" key={product.id}><Link to={`/product/${product.id}`} className="wishlist-product-image"><StoreImage src={product.image} alt={product.name} /></Link><div className="wishlist-product-info"><span className="eyebrow">{product.category}</span><Link className="cart-item-name" to={`/product/${product.id}`}>{product.name}</Link><div className="product-prices"><span className="price">{formatPrice(product.price)}</span>{product.originalPrice && <del className="old-price">{formatPrice(product.originalPrice)}</del>}</div><div className="wishlist-product-actions"><button className="button button--primary" type="button" onClick={() => moveToCart(product)}>Move to cart</button><button className="remove-item" type="button" onClick={() => { setWishlist((current) => current.filter((item) => item.id !== product.id)); notify(`${product.name} removed from your wishlist`) }}>Remove</button></div></div></article>)}</div>
        : <div className="commerce-empty"><p>You haven’t saved anything yet. Add a heart to the pieces you love and they’ll find their way here.</p><Link className="button button--primary" to="/shop">Browse Shop <Icon name="arrow" size={18} /></Link></div>}
    </main>
  )
}

const pakistanCities = ['Rawalpindi', 'Islamabad', 'Lahore', 'Karachi', 'Peshawar', 'Faisalabad']
const freeDeliveryCities = ['Islamabad', 'Rawalpindi', 'Lahore']

function CheckoutPage() {
  const { cart, setCart, setOrder, setOrders, notify, user, couponCode, setCouponCode } = useStore()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const placeOrderRef = useRef(false)
  const [values, setValues] = useState({ name: user?.name || '', phone: '', address: '', city: '', payment: 'Cash on Delivery' })
  const [errors, setErrors] = useState({})
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const deliveryFee = freeDeliveryCities.includes(values.city) ? 0 : 2500
  const discount = couponCode === 'ROOM10' ? Math.round(subtotal * 0.1) : 0
  const total = subtotal + deliveryFee - discount
  const update = (field) => (event) => {
    const value = event.target.value
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }
  function validateAddress() {
    const nextErrors = {}
    if (values.name.trim().length < 2) nextErrors.name = 'Enter the name for this delivery.'
    if (!/^03\d{2}-?\d{7}$/.test(values.phone.replace(/\s/g, ''))) nextErrors.phone = 'Enter a Pakistani mobile number in the format 03XX-XXXXXXX.'
    if (values.address.trim().length < 10) nextErrors.address = 'Enter a complete street address, including house number and area.'
    if (!pakistanCities.includes(values.city)) nextErrors.city = 'Choose a delivery city from the list.'
    setErrors((current) => ({ ...current, name: nextErrors.name || '', phone: nextErrors.phone || '', address: nextErrors.address || '', city: nextErrors.city || '' }))
    return Object.keys(nextErrors).length === 0
  }
  function continueToPayment() {
    if (validateAddress()) setStep(1)
  }
  function continueToReview() {
    if (!values.payment) {
      setErrors((current) => ({ ...current, payment: 'Choose a payment option to continue.' }))
      return
    }
    setStep(2)
  }
  async function placeOrder() {
    if (placeOrderRef.current) return
    if (!cart.length) {
      setErrors((current) => ({ ...current, cart: 'Your cart is empty. Add a piece before checkout.' }))
      return
    }
    if (!validateAddress()) {
      setStep(0)
      return
    }
    if (!values.payment) {
      setErrors((current) => ({ ...current, payment: 'Choose a payment option to continue.' }))
      setStep(1)
      return
    }
    placeOrderRef.current = true
    setIsPlacingOrder(true)
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    const orderNumber = `RN-${Date.now().toString().slice(-7)}`
    const deliveryDate = new Date()
    deliveryDate.setDate(deliveryDate.getDate() + Math.max(...cart.map((item) => item.deliveryDays || 7)) + 2)
    const newOrder = { orderNumber, createdAt: new Date().toISOString(), status: 'Processing', items: cart, customer: { ...values }, subtotal, discount, couponCode, deliveryFee, total, estimatedDeliveryDate: deliveryDate.toISOString() }
    setOrder(newOrder)
    setOrders((current) => [newOrder, ...current.filter((savedOrder) => savedOrder.orderNumber !== orderNumber)])
    setCart([])
    setCouponCode('')
    notify(`Order ${orderNumber} placed successfully`)
    navigate('/order-confirmation')
  }
  if (!cart.length) {
    return <main className="page-shell empty-state"><span className="eyebrow">Checkout</span><h1>Your cart is waiting for a piece.</h1><Link className="button button--primary" to="/shop">Browse the collection</Link></main>
  }
  return (
    <main className="page-shell commerce-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/cart">Cart</Link><span>/</span><span>Checkout</span></div>
      <div className="commerce-heading"><div><span className="eyebrow">A few details, then it’s yours</span><h1>Checkout.</h1></div></div>
      <div className="commerce-layout checkout-layout">
        <section className="checkout-flow">
          <ol className="checkout-progress" aria-label="Checkout progress">{['Address', 'Payment', 'Review'].map((label, index) => <li className={index === step ? 'is-current' : index < step ? 'is-complete' : ''} aria-current={index === step ? 'step' : undefined} key={label}><span>{index < step ? '✓' : index + 1}</span>{label}</li>)}</ol>
          {step === 0 && <section className="checkout-form"><h2>Delivery address</h2>
            <div className="form-field"><label htmlFor="delivery-name">Full name</label><input id="delivery-name" autoComplete="name" value={values.name} onChange={update('name')} placeholder="Name for the delivery" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'delivery-name-error' : undefined} />{errors.name && <span className="field-error" id="delivery-name-error" role="alert">{errors.name}</span>}</div>
            <div className="form-field"><label htmlFor="delivery-phone">Mobile number</label><input id="delivery-phone" type="tel" autoComplete="tel" value={values.phone} onChange={update('phone')} placeholder="0300-1234567" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'delivery-phone-error' : undefined} />{errors.phone && <span className="field-error" id="delivery-phone-error" role="alert">{errors.phone}</span>}</div>
            <div className="form-field"><label htmlFor="delivery-city">City</label><select id="delivery-city" value={values.city} onChange={update('city')} aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? 'delivery-city-error' : undefined}><option value="">Select your city</option>{pakistanCities.map((city) => <option key={city} value={city}>{city}</option>)}</select>{errors.city && <span className="field-error" id="delivery-city-error" role="alert">{errors.city}</span>}</div>
            <div className="form-field"><label htmlFor="delivery-address">Full address</label><textarea id="delivery-address" rows="3" autoComplete="street-address" value={values.address} onChange={update('address')} placeholder="House, street, sector or neighbourhood" aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'delivery-address-error' : undefined} />{errors.address && <span className="field-error" id="delivery-address-error" role="alert">{errors.address}</span>}</div>
            <button className="button button--primary button--wide" type="button" onClick={continueToPayment}>Continue to Payment <Icon name="arrow" size={17} /></button>
          </section>}
          {step === 1 && <section className="checkout-form"><h2>Choose payment</h2>
            <div className="payment-options">
              {[
                ['Cash on Delivery', 'Pay cash when your furniture arrives.', 'COD'],
                ['Bank Transfer', 'Transfer instructions will be shared after placing the order.', 'BANK'],
                ['Card', 'Card payment is a UI demo; no card details are collected.', 'CARD'],
              ].map(([method, description, label]) => <label className={`payment-option ${values.payment === method ? 'is-selected' : ''}`} key={method}><input type="radio" name="payment" value={method} checked={values.payment === method} onChange={(event) => { update('payment')(event); setErrors((current) => ({ ...current, payment: '' })) }} /><span><strong>{method}</strong><small>{description}</small></span><b>{label}</b></label>)}
            </div>
            {errors.payment && <span className="field-error" role="alert">{errors.payment}</span>}
            <div className="checkout-step-actions"><button className="button button--outline" type="button" onClick={() => setStep(0)}>Back to Address</button><button className="button button--primary" type="button" onClick={continueToReview}>Continue to Review <Icon name="arrow" size={17} /></button></div>
          </section>}
          {step === 2 && <section className="checkout-form review-form"><h2>Review your order</h2>
            {errors.cart && <span className="field-error" role="alert">{errors.cart}</span>}
            <section className="review-section"><div className="review-section-heading"><h3>Delivery address</h3><button type="button" onClick={() => setStep(0)}>Edit</button></div><p><strong>{values.name}</strong><br />{values.address}<br />{values.city} · {values.phone}</p></section>
            <section className="review-section"><div className="review-section-heading"><h3>Payment method</h3><button type="button" onClick={() => setStep(1)}>Edit</button></div><p>{values.payment}{values.payment !== 'Cash on Delivery' && <span className="demo-payment-note"> · Demo option; no payment is processed.</span>}</p></section>
            <section className="review-section"><div className="review-section-heading"><h3>Items</h3><Link to="/cart">Edit</Link></div>{cart.map((item) => <div className="review-item" key={`${item.id}-${item.color}`}><span>{item.name}<small>{item.color || item.colors[0]} · Qty {item.quantity}</small></span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}</section>
            <div className="review-totals"><div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>{discount > 0 && <div><span>ROOM10 discount</span><strong>−{formatPrice(discount)}</strong></div>}<div><span>Delivery</span><strong>{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</strong></div><div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div></div>
            <div className="checkout-step-actions"><button className="button button--outline" type="button" onClick={() => setStep(1)} disabled={isPlacingOrder}>Back to Payment</button><button className="button button--primary" type="button" onClick={placeOrder} disabled={isPlacingOrder} aria-busy={isPlacingOrder}>{isPlacingOrder && <span className="button-spinner" aria-hidden="true" />} {isPlacingOrder ? 'Placing order...' : `Place Order · ${formatPrice(total)}`}</button></div>
          </section>}
        </section>
        <aside className="order-summary checkout-summary"><h2>Your order</h2>{cart.map((item) => <div className="checkout-line" key={`${item.id}-${item.color}`}><span>{item.name} × {item.quantity}</span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}<div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>{discount > 0 && <div className="discount-line"><span>ROOM10 discount</span><strong>−{formatPrice(discount)}</strong></div>}<div><span>Delivery</span><strong>{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</strong></div><div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div><div className="cod-note"><span>✓</span><p><strong>Safe, flexible payment</strong><br />Cash on Delivery, Bank Transfer or Card.</p></div><p className="checkout-delivery-note">Free delivery in Rawalpindi, Islamabad and Lahore. Other cities: {formatPrice(2500)}.</p></aside>
      </div>
    </main>
  )
}

function OrderConfirmation() {
  const { order } = useStore()
  if (!order) return <main className="page-shell empty-state"><span className="eyebrow">Order confirmation</span><h1>No recent order found.</h1><Link className="button button--primary" to="/shop">Browse the collection</Link></main>
  const estimatedDate = order.estimatedDeliveryDate ? new Date(order.estimatedDeliveryDate) : null
  return (
    <main className="page-shell confirmation-page">
      <div className="confirmation-mark" aria-hidden="true">✓</div><span className="eyebrow">Thank you for choosing RoomNest</span><h1>Order confirmed.</h1><p className="confirmation-intro">Order <strong>{order.orderNumber}</strong> is confirmed. Your furniture is getting ready for its new home.</p>
      <div className="estimated-delivery"><span>Estimated delivery</span><strong>{estimatedDate ? estimatedDate.toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Within 7–10 days'}</strong><small>We’ll call {order.customer.phone} before delivery.</small></div>
      <div className="confirmation-card"><div><span>Delivering to</span><strong>{order.customer.name}</strong><p>{order.customer.address}<br />{order.customer.city} · {order.customer.phone}</p></div><div><span>Payment</span><strong>{order.customer.payment}</strong><p>{order.customer.payment === 'Cash on Delivery' ? `Pay ${formatPrice(order.total)} when your order arrives.` : 'This payment option is a UI demo; no payment was processed.'}</p></div><section className="confirmation-items"><span>Order summary</span>{order.items.map((item) => <div className="review-item" key={`${item.id}-${item.color}`}><span>{item.name}<small>{item.color || item.colors[0]} · Qty {item.quantity}</small></span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}<div className="confirmation-total"><span>Items subtotal</span><strong>{formatPrice(order.subtotal)}</strong></div>{order.discount > 0 && <div className="confirmation-total"><span>Coupon discount</span><strong>−{formatPrice(order.discount)}</strong></div>}<div className="confirmation-total"><span>Delivery</span><strong>{order.deliveryFee === 0 ? 'Free' : formatPrice(order.deliveryFee)}</strong></div><div className="confirmation-total"><span>Order total</span><strong>{formatPrice(order.total)}</strong></div></section></div>
      <div className="confirmation-actions"><Link className="button button--primary" to="/shop">Continue Shopping <Icon name="arrow" size={18} /></Link><Link className="button button--outline" to="/profile?tab=orders">View My Orders</Link></div>
    </main>
  )
}

function CheckoutRoute() {
  const { user } = useStore()
  const location = useLocation()
  return user ? <CheckoutPage /> : <Navigate to="/login" state={{ from: location.pathname }} replace />
}

function ProfilePage() {
  const { user, setUser, orders, addresses, setAddresses, notify } = useStore()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabRefs = useRef([])
  const validTabs = ['orders', 'addresses', 'settings']
  const requestedTab = searchParams.get('tab')
  const activeTab = validTabs.includes(requestedTab) ? requestedTab : 'orders'
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [addressDraft, setAddressDraft] = useState({ label: '', name: user?.name || '', phone: user?.phone || '', city: '', address: '' })
  const [editingAddressId, setEditingAddressId] = useState(null)
  const [addressErrors, setAddressErrors] = useState({})
  const [settings, setSettings] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' })
  const [settingsErrors, setSettingsErrors] = useState({})
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [dialog, setDialog] = useState(null)

  if (!user) return <Navigate to="/login" state={{ from: `/profile?tab=${activeTab}` }} replace />

  const savedAddresses = Array.isArray(addresses) ? addresses : []
  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  const selectedOrder = sortedOrders.find((savedOrder) => savedOrder.orderNumber === selectedOrderId)
  const tabLabels = { orders: 'My Orders', addresses: 'Saved Addresses', settings: 'Account Settings' }
  const setTab = (tab) => {
    setSearchParams({ tab })
    setSelectedOrderId(null)
  }
  function moveTab(event, index) {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const nextIndex = event.key === 'Home' ? 0
      : event.key === 'End' ? validTabs.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + validTabs.length) % validTabs.length
    setTab(validTabs[nextIndex])
    tabRefs.current[nextIndex]?.focus()
  }
  function updateAddress(field) {
    return (event) => {
      const value = event.target.value
      setAddressDraft((current) => ({ ...current, [field]: value }))
      setAddressErrors((current) => ({ ...current, [field]: '' }))
    }
  }
  function resetAddress() {
    setAddressDraft({ label: '', name: user.name || '', phone: user.phone || '', city: '', address: '' })
    setEditingAddressId(null)
    setAddressErrors({})
  }
  function saveAddress(event) {
    event.preventDefault()
    const errors = {}
    if (addressDraft.label.trim().length < 2) errors.label = 'Enter a label such as Home or Work.'
    if (addressDraft.name.trim().length < 2) errors.name = 'Enter the recipient’s name.'
    if (!/^03\d{2}-?\d{7}$/.test(addressDraft.phone.replace(/\s/g, ''))) errors.phone = 'Use a Pakistani mobile number, for example 0300-1234567.'
    if (!pakistanCities.includes(addressDraft.city)) errors.city = 'Choose a city from the list.'
    if (addressDraft.address.trim().length < 10) errors.address = 'Enter a complete address of at least 10 characters.'
    setAddressErrors(errors)
    if (Object.keys(errors).length) return
    if (editingAddressId) {
      setAddresses((current) => current.map((address) => address.id === editingAddressId ? { ...addressDraft, id: editingAddressId } : address))
      notify('Saved address updated')
    } else {
      setAddresses((current) => [...current, { ...addressDraft, id: `address-${Date.now()}` }])
      notify('Address saved')
    }
    resetAddress()
  }
  function editAddress(address) {
    setAddressDraft({ label: address.label, name: address.name, phone: address.phone, city: address.city, address: address.address })
    setEditingAddressId(address.id)
    setAddressErrors({})
    document.getElementById('saved-address-label')?.focus()
  }
  function saveAccount(event) {
    event.preventDefault()
    const errors = {}
    if (settings.name.trim().length < 2) errors.name = 'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email.trim())) errors.email = 'Enter a valid email address.'
    if (!/^03\d{2}-?\d{7}$/.test(settings.phone.replace(/\s/g, ''))) errors.phone = 'Use a Pakistani mobile number, for example 0300-1234567.'
    setSettingsErrors(errors)
    if (Object.keys(errors).length) return
    setUser({ ...user, ...settings, name: settings.name.trim(), email: settings.email.trim() })
    notify('Account details updated')
  }
  function savePassword(event) {
    event.preventDefault()
    const errors = {}
    if (password.current.length < 8) errors.current = 'Enter your current password (at least 8 characters).'
    if (password.next.length < 8) errors.next = 'Use at least 8 characters for your new password.'
    if (password.confirm !== password.next) errors.confirm = 'The passwords do not match.'
    setPasswordErrors(errors)
    if (Object.keys(errors).length) return
    setPassword({ current: '', next: '', confirm: '' })
    notify('Password form validated. Passwords are not stored in this demo.')
  }
  function confirmDialog() {
    if (dialog?.type === 'logout') {
      setUser(null)
      navigate('/', { replace: true })
    } else if (dialog?.type === 'delete-address') {
      setAddresses((current) => current.filter((address) => address.id !== dialog.addressId))
      notify('Saved address removed')
    }
    setDialog(null)
  }

  return (
    <main className="page-shell commerce-page profile-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>My account</span></div>
      <div className="commerce-heading"><div><span className="eyebrow">Your RoomNest</span><h1>Hello, {user.name}.</h1></div></div>
      <div className="profile-tabs" role="tablist" aria-label="Profile sections">
        {validTabs.map((tab, index) => <button key={tab} ref={(element) => { tabRefs.current[index] = element }} id={`profile-tab-${tab}`} className={activeTab === tab ? 'is-active' : ''} type="button" role="tab" aria-selected={activeTab === tab} aria-controls="profile-tab-panel" tabIndex={activeTab === tab ? 0 : -1} onClick={() => setTab(tab)} onKeyDown={(event) => moveTab(event, index)}>{tabLabels[tab]}</button>)}
      </div>
      <section className="profile-tab-panel" id="profile-tab-panel" role="tabpanel" aria-labelledby={`profile-tab-${activeTab}`} tabIndex="0">
        {activeTab === 'orders' && <section className="profile-section">
          {selectedOrder ? <div className="profile-order-detail">
            <button type="button" className="text-link profile-back-link" onClick={() => setSelectedOrderId(null)}>← Back to My Orders</button>
            <div className="profile-order-detail-heading"><div><span className="eyebrow">Order details</span><h2>{selectedOrder.orderNumber}</h2><p>Placed {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' }) : 'recently'}</p></div><span className={`status-badge status-badge--${(selectedOrder.status || 'Processing').toLowerCase()}`}>{selectedOrder.status || 'Processing'}</span></div>
            <ol className="order-timeline" aria-label="Order status timeline">{['Processing', 'Shipped', 'Delivered'].map((status, index) => {
              const statusIndex = ['Processing', 'Shipped', 'Delivered'].indexOf(selectedOrder.status || 'Processing')
              const isComplete = index <= Math.max(0, statusIndex)
              return <li className={`${isComplete ? 'is-complete' : ''} ${index === statusIndex ? 'is-current' : ''}`} key={status}><span aria-hidden="true">{isComplete ? '✓' : index + 1}</span><div><strong>{status}</strong><small>{index === 0 ? 'Order received and being prepared.' : index === 1 ? 'We’ll update you when the order is on its way.' : 'Your furniture has arrived at its new home.'}</small></div></li>
            })}</ol>
            <section className="profile-order-items"><h3>Items</h3>{selectedOrder.items.map((item) => <div className="profile-order-item" key={`${item.id}-${item.color}`}><StoreImage src={item.image} alt={item.name} /><span>{item.name}<small>{item.color || item.colors?.[0]} · Qty {item.quantity}</small></span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}</section>
            <section className="profile-order-summary"><p><span>Payment</span><strong>{selectedOrder.customer?.payment || '—'}</strong></p><p><span>Delivering to</span><strong>{selectedOrder.customer?.city || '—'}</strong></p><p><span>Total</span><strong>{formatPrice(selectedOrder.total)}</strong></p></section>
          </div> : sortedOrders.length ? <div className="profile-orders-list">
            <div className="profile-section-heading"><div><h2>My Orders</h2><p>{sortedOrders.length} order{sortedOrders.length === 1 ? '' : 's'} on your account</p></div><Link className="text-link" to="/shop">Start shopping <Icon name="arrow" size={15} /></Link></div>
            {sortedOrders.map((savedOrder) => <article className="profile-order-card" key={savedOrder.orderNumber}>
              <div className="profile-order-card-head"><div><span>Order number</span><strong>{savedOrder.orderNumber}</strong></div><span className={`status-badge status-badge--${(savedOrder.status || 'Processing').toLowerCase()}`}>{savedOrder.status || 'Processing'}</span></div>
              <div className="profile-order-card-body">{savedOrder.items.slice(0, 3).map((item) => <StoreImage key={`${item.id}-${item.color}`} src={item.image} alt={item.name} title={item.name} />)}<span>{savedOrder.items.length} item{savedOrder.items.length === 1 ? '' : 's'}</span><span>{savedOrder.createdAt ? new Date(savedOrder.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date unavailable'}</span><strong>{formatPrice(savedOrder.total)}</strong></div>
              <button type="button" className="profile-order-open" onClick={() => setSelectedOrderId(savedOrder.orderNumber)}>View order details <Icon name="arrow" size={15} /></button>
            </article>)}
          </div> : <div className="profile-empty"><span className="eyebrow">A home is waiting</span><h2>No orders yet.</h2><p>Your first RoomNest piece is just around the corner.</p><Link className="button button--primary" to="/shop">Start Shopping <Icon name="arrow" size={17} /></Link></div>}
        </section>}

        {activeTab === 'addresses' && <section className="profile-section">
          <div className="profile-section-heading"><div><h2>Saved Addresses</h2><p>Keep delivery details ready for your next order.</p></div></div>
          {savedAddresses.length > 0 && <div className="saved-address-grid">{savedAddresses.map((address) => <article className="saved-address-card" key={address.id}><span className="address-label">{address.label}</span><strong>{address.name}</strong><p>{address.address}<br />{address.city} · {address.phone}</p><div><button className="text-link" type="button" onClick={() => editAddress(address)}>Edit</button><button className="remove-item" type="button" onClick={() => setDialog({ type: 'delete-address', addressId: address.id })}>Delete</button></div></article>)}</div>}
          <form className="profile-form address-form" onSubmit={saveAddress} noValidate>
            <h3>{editingAddressId ? 'Edit address' : 'Add a saved address'}</h3>
            <div className="profile-form-grid">
              <div className="form-field"><label htmlFor="saved-address-label">Address label</label><input id="saved-address-label" value={addressDraft.label} onChange={updateAddress('label')} placeholder="Home, Work..." aria-invalid={Boolean(addressErrors.label)} aria-describedby={addressErrors.label ? 'saved-address-label-error' : undefined} />{addressErrors.label && <span className="field-error" id="saved-address-label-error" role="alert">{addressErrors.label}</span>}</div>
              <div className="form-field"><label htmlFor="saved-address-name">Recipient name</label><input id="saved-address-name" autoComplete="name" value={addressDraft.name} onChange={updateAddress('name')} aria-invalid={Boolean(addressErrors.name)} aria-describedby={addressErrors.name ? 'saved-address-name-error' : undefined} />{addressErrors.name && <span className="field-error" id="saved-address-name-error" role="alert">{addressErrors.name}</span>}</div>
              <div className="form-field"><label htmlFor="saved-address-phone">Mobile number</label><input id="saved-address-phone" type="tel" autoComplete="tel" value={addressDraft.phone} onChange={updateAddress('phone')} placeholder="0300-1234567" aria-invalid={Boolean(addressErrors.phone)} aria-describedby={addressErrors.phone ? 'saved-address-phone-error' : undefined} />{addressErrors.phone && <span className="field-error" id="saved-address-phone-error" role="alert">{addressErrors.phone}</span>}</div>
              <div className="form-field"><label htmlFor="saved-address-city">City</label><select id="saved-address-city" value={addressDraft.city} onChange={updateAddress('city')} aria-invalid={Boolean(addressErrors.city)} aria-describedby={addressErrors.city ? 'saved-address-city-error' : undefined}><option value="">Select a city</option>{pakistanCities.map((city) => <option key={city}>{city}</option>)}</select>{addressErrors.city && <span className="field-error" id="saved-address-city-error" role="alert">{addressErrors.city}</span>}</div>
              <div className="form-field profile-form-grid-wide"><label htmlFor="saved-address-street">Full address</label><textarea id="saved-address-street" rows="3" autoComplete="street-address" value={addressDraft.address} onChange={updateAddress('address')} placeholder="House number, street, area and any delivery directions" aria-invalid={Boolean(addressErrors.address)} aria-describedby={addressErrors.address ? 'saved-address-street-error' : undefined} />{addressErrors.address && <span className="field-error" id="saved-address-street-error" role="alert">{addressErrors.address}</span>}</div>
            </div>
            <div className="profile-form-actions"><button className="button button--primary" type="submit">{editingAddressId ? 'Save changes' : 'Save address'}</button>{editingAddressId && <button className="button button--outline" type="button" onClick={resetAddress}>Cancel edit</button>}</div>
          </form>
        </section>}

        {activeTab === 'settings' && <section className="profile-section account-settings">
          <form className="profile-form" onSubmit={saveAccount} noValidate>
            <h2>Account Settings</h2><p>Update the details associated with your RoomNest account.</p>
            <div className="profile-form-grid">
              <div className="form-field"><label htmlFor="account-name">Full name</label><input id="account-name" autoComplete="name" value={settings.name} onChange={(event) => { setSettings((current) => ({ ...current, name: event.target.value })); setSettingsErrors((current) => ({ ...current, name: '' })) }} aria-invalid={Boolean(settingsErrors.name)} aria-describedby={settingsErrors.name ? 'account-name-error' : undefined} />{settingsErrors.name && <span className="field-error" id="account-name-error" role="alert">{settingsErrors.name}</span>}</div>
              <div className="form-field"><label htmlFor="account-email">Email address</label><input id="account-email" type="email" autoComplete="email" value={settings.email} onChange={(event) => { setSettings((current) => ({ ...current, email: event.target.value })); setSettingsErrors((current) => ({ ...current, email: '' })) }} aria-invalid={Boolean(settingsErrors.email)} aria-describedby={settingsErrors.email ? 'account-email-error' : undefined} />{settingsErrors.email && <span className="field-error" id="account-email-error" role="alert">{settingsErrors.email}</span>}</div>
              <div className="form-field"><label htmlFor="account-phone">Mobile number</label><input id="account-phone" type="tel" autoComplete="tel" value={settings.phone} onChange={(event) => { setSettings((current) => ({ ...current, phone: event.target.value })); setSettingsErrors((current) => ({ ...current, phone: '' })) }} placeholder="0300-1234567" aria-invalid={Boolean(settingsErrors.phone)} aria-describedby={settingsErrors.phone ? 'account-phone-error' : undefined} />{settingsErrors.phone && <span className="field-error" id="account-phone-error" role="alert">{settingsErrors.phone}</span>}</div>
            </div>
            <button className="button button--primary" type="submit">Save account details</button>
          </form>
          <form className="profile-form password-form" onSubmit={savePassword} noValidate>
            <h3>Change password</h3><p className="demo-note">This course-project demo does not store passwords or connect to an authentication service.</p>
            {[
              ['current', 'Current password'],
              ['next', 'New password'],
              ['confirm', 'Confirm new password'],
            ].map(([field, label]) => <div className="form-field" key={field}><label htmlFor={`password-${field}`}>{label}</label><input id={`password-${field}`} type="password" autoComplete={field === 'current' ? 'current-password' : 'new-password'} value={password[field]} onChange={(event) => { setPassword((current) => ({ ...current, [field]: event.target.value })); setPasswordErrors((current) => ({ ...current, [field]: '' })) }} aria-invalid={Boolean(passwordErrors[field])} aria-describedby={passwordErrors[field] ? `password-${field}-error` : undefined} />{passwordErrors[field] && <span className="field-error" id={`password-${field}-error`} role="alert">{passwordErrors[field]}</span>}</div>)}
            <button className="button button--outline" type="submit">Validate password change</button>
          </form>
          <section className="logout-section"><div><h3>Sign out</h3><p>Sign out of RoomNest on this device.</p></div><button className="button button--outline" type="button" onClick={() => setDialog({ type: 'logout' })}>Log out</button></section>
        </section>}
      </section>
      {dialog && <ConfirmDialog title={dialog.type === 'logout' ? 'Log out of RoomNest?' : 'Remove this address?'} message={dialog.type === 'logout' ? 'You can log back in at any time. Your cart and saved items will remain on this device.' : 'This saved delivery address will be removed from your account on this device.'} confirmLabel={dialog.type === 'logout' ? 'Log out' : 'Remove address'} onCancel={() => setDialog(null)} onConfirm={confirmDialog} />}
    </main>
  )
}

function ConfirmDialog({ title, message, confirmLabel, onCancel, onConfirm }) {
  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
      return
    }
    if (event.key !== 'Tab') return
    const buttons = [...event.currentTarget.querySelectorAll('button:not([disabled])')]
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
  return <div className="dialog-backdrop"><section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message" onKeyDown={handleKeyDown}><h2 id="confirm-dialog-title">{title}</h2><p id="confirm-dialog-message">{message}</p><div className="confirm-dialog-actions"><button type="button" className="button button--outline" autoFocus onClick={onCancel}>Cancel</button><button type="button" className="button button--primary" onClick={onConfirm}>{confirmLabel}</button></div></section></div>
}

const businessPlans = [
  { id: 'starter', name: 'Starter', monthly: 4999, description: 'A simple way to bring room previews to your store.', features: ['Up to 50 product previews', '1 store account', 'Email support'] },
  { id: 'growth', name: 'Growth', monthly: 12999, description: 'More ways to help growing furniture brands sell with confidence.', features: ['Unlimited product previews', 'Up to 5 store accounts', 'Priority support', 'Preview analytics'], popular: true },
  { id: 'enterprise', name: 'Enterprise', monthly: 29999, description: 'A tailored preview experience for established retailers.', features: ['Everything in Growth', 'Custom integrations', 'Dedicated onboarding', 'Multi-store controls'] },
]

function ForBusinessPage() {
  const [yearly, setYearly] = useState(false)
  const [trial, setTrial] = useState({ store: '', owner: '', email: '', phone: '', plan: 'growth' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const features = [
    { number: '01', title: 'Upload a room photo', description: 'Your customers start with a photo of their own living room, bedroom or dining space. Room Preview gives them a familiar canvas to plan around.', image: '/editorial/hero-living.jpg', alt: 'A warm living room interior with a sofa and natural light' },
    { number: '02', title: 'Drag and place furniture', description: 'Let shoppers see how a sofa, bed or table could fit before they buy. They can move pieces around and explore the room from their own point of view.', image: '/editorial/business-step-2.jpg', alt: 'A carefully furnished room with a sofa and tables' },
    { number: '03', title: 'Save a room preview', description: 'Customers can save a PNG of their room idea and compare choices side-by-side to narrow their decision with confidence.', image: '/editorial/business-step-3.jpg', alt: 'A bright, inviting home interior prepared as a room preview' },
  ]
  function updateTrial(field, value) {
    setTrial((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }
  function choosePlan(plan) {
    updateTrial('plan', plan)
    document.getElementById('trial-store-name')?.focus()
    document.getElementById('trial-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  function submitTrial(event) {
    event.preventDefault()
    const nextErrors = {}
    if (trial.store.trim().length < 2) nextErrors.store = 'Enter your store name.'
    if (trial.owner.trim().length < 2) nextErrors.owner = 'Enter the owner or contact name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trial.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!/^03\d{2}-?\d{7}$/.test(trial.phone.replace(/\s/g, ''))) nextErrors.phone = 'Use a Pakistani mobile number, for example 0300-1234567.'
    if (!businessPlans.some((plan) => plan.id === trial.plan)) nextErrors.plan = 'Choose a subscription plan.'
    setErrors(nextErrors)
    if (!Object.keys(nextErrors).length) setSubmitted(true)
  }
  return (
    <main className="business-page">
      <section className="business-hero page-shell">
        <div className="business-hero-copy"><span className="eyebrow">RoomNest for business</span><h1>Let your customers see furniture in <em>their own room.</em></h1><p>Room Preview helps furniture stores make online shopping feel more personal. Give customers a simple way to imagine your products in their space before they decide.</p><a className="button button--primary" href="#business-pricing">Explore plans <Icon name="arrow" size={17} /></a><span className="business-hero-note">Made for furniture retailers across Pakistan.</span></div>
        <div className="business-hero-image"><img src="/editorial/business-hero.jpg" alt="Comfortable living room showing how furniture can transform a space" /><span>YOUR PRODUCTS · THEIR SPACE</span></div>
      </section>
      <section className="business-intro page-shell"><span className="eyebrow">Shopping should feel personal</span><h2>Less guessing.<br /><em>More imagining.</em></h2><p>Room Preview is a monthly SaaS tool for furniture stores. Add it to your digital shopping journey and help customers picture the pieces they love at home.</p></section>
      <section className="business-features page-shell" aria-label="How Room Preview works">{features.map((feature, index) => <article className={`business-feature ${index % 2 ? 'business-feature--reverse' : ''}`} key={feature.number}><div className="business-feature-image"><img src={feature.image} alt={feature.alt} loading="lazy" /></div><div className="business-feature-copy"><span className="eyebrow">STEP {feature.number}</span><h2>{feature.title}</h2><p>{feature.description}</p></div></article>)}</section>
      <section className="business-pricing" id="business-pricing"><div className="page-shell"><div className="business-section-heading"><span className="eyebrow">Plans for every size</span><h2>Choose room to grow.</h2><p>Start with the plan that fits your store. Change it as you grow.</p></div>
        <fieldset className="billing-toggle"><legend className="sr-only">Choose billing frequency</legend><label><input type="radio" name="business-billing" checked={!yearly} onChange={() => setYearly(false)} />Monthly</label><label><input type="radio" name="business-billing" checked={yearly} onChange={() => setYearly(true)} />Yearly <span>Save 20%</span></label></fieldset>
        <div className="business-plan-grid">{businessPlans.map((plan) => {
          const monthlyPrice = yearly ? Math.round(plan.monthly * 0.8) : plan.monthly
          const annualPrice = monthlyPrice * 12
          return <article className={`business-plan-card ${plan.popular ? 'is-popular' : ''}`} key={plan.id}>{plan.popular && <span className="popular-badge">Most Popular</span>}<h3>{plan.name}</h3><p>{plan.description}</p><div className="business-plan-price"><strong>{formatPrice(monthlyPrice)}</strong><span>/ month</span></div>{yearly ? <p className="billing-caption">Billed yearly at {formatPrice(annualPrice)} · 20% off</p> : <p className="billing-caption">Billed monthly · cancel anytime</p>}<ul>{plan.features.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul><button className={`button ${plan.popular ? 'button--primary' : 'button--outline'} button--wide`} type="button" onClick={() => choosePlan(plan.id)}>Start Free Trial</button></article>
        })}</div>
      </div></section>
      <section className="business-faq page-shell"><div><span className="eyebrow">A few good questions</span><h2>Before you begin.</h2></div><div className="faq-list">
        <details><summary>What is Room Preview?</summary><p>Room Preview is a subscription tool for furniture retailers. It lets your customers place product previews into a photo of their own room.</p></details>
        <details><summary>Can I change my plan later?</summary><p>Yes. Choose a plan to get started and adjust your subscription as your store and preview needs change.</p></details>
        <details><summary>Does the free trial require a payment card?</summary><p>No card details are collected in this project demo. The trial form is a prototype and does not create a real subscription.</p></details>
      </div></section>
      <section className="business-trial page-shell" id="trial-form"><div className="business-trial-copy"><span className="eyebrow">Take the first step</span><h2>Make room for<br /><em>what’s next.</em></h2><p>Tell us a little about your store and choose a plan to explore Room Preview.</p></div>{submitted ? <div className="trial-success" role="status"><span aria-hidden="true">✓</span><h3>Thanks, {trial.owner}.</h3><p>Your free-trial request is ready in this demo. We haven’t sent your details to a server.</p><button className="text-link" type="button" onClick={() => setSubmitted(false)}>Edit your request</button></div> : <form className="trial-form" onSubmit={submitTrial} noValidate>
        <div className="form-field"><label htmlFor="trial-store-name">Store name</label><input id="trial-store-name" value={trial.store} onChange={(event) => updateTrial('store', event.target.value)} aria-invalid={Boolean(errors.store)} aria-describedby={errors.store ? 'trial-store-error' : undefined} />{errors.store && <span className="field-error" id="trial-store-error" role="alert">{errors.store}</span>}</div>
        <div className="form-field"><label htmlFor="trial-owner-name">Owner or contact name</label><input id="trial-owner-name" autoComplete="name" value={trial.owner} onChange={(event) => updateTrial('owner', event.target.value)} aria-invalid={Boolean(errors.owner)} aria-describedby={errors.owner ? 'trial-owner-error' : undefined} />{errors.owner && <span className="field-error" id="trial-owner-error" role="alert">{errors.owner}</span>}</div>
        <div className="form-field"><label htmlFor="trial-email">Email address</label><input id="trial-email" type="email" autoComplete="email" value={trial.email} onChange={(event) => updateTrial('email', event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'trial-email-error' : undefined} />{errors.email && <span className="field-error" id="trial-email-error" role="alert">{errors.email}</span>}</div>
        <div className="form-field"><label htmlFor="trial-phone">Mobile number</label><input id="trial-phone" type="tel" autoComplete="tel" placeholder="0300-1234567" value={trial.phone} onChange={(event) => updateTrial('phone', event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'trial-phone-error' : undefined} />{errors.phone && <span className="field-error" id="trial-phone-error" role="alert">{errors.phone}</span>}</div>
        <div className="form-field"><label htmlFor="trial-plan">Plan</label><select id="trial-plan" value={trial.plan} onChange={(event) => updateTrial('plan', event.target.value)} aria-invalid={Boolean(errors.plan)} aria-describedby={errors.plan ? 'trial-plan-error' : undefined}>{businessPlans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select>{errors.plan && <span className="field-error" id="trial-plan-error" role="alert">{errors.plan}</span>}</div>
        <button className="button button--primary button--wide" type="submit">Start Free Trial <Icon name="arrow" size={17} /></button>
      </form>}</section>
    </main>
  )
}

function ContactPage() {
  const [values, setValues] = useState({ name: '', email: '', phone: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setSent(false)
  }
  function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (values.name.trim().length < 2) nextErrors.name = 'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (values.phone && !/^03\d{2}-?\d{7}$/.test(values.phone.replace(/\s/g, ''))) nextErrors.phone = 'Use a Pakistani mobile number, for example 0300-1234567.'
    if (values.message.trim().length < 10) nextErrors.message = 'Please share a little more (at least 10 characters).'
    setErrors(nextErrors)
    if (!Object.keys(nextErrors).length) setSent(true)
  }
  return <main className="page-shell contact-page">
    <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Contact</span></div>
    <section className="contact-heading"><span className="eyebrow">We’re happy to help</span><h1>Let’s talk about <em>home.</em></h1><p>Questions about an order, a piece or RoomNest for business? Send us a note or reach out directly.</p></section>
    <div className="contact-layout"><form className="contact-form" onSubmit={submit} noValidate><h2>Send us a message</h2>
      <div className="form-field"><label htmlFor="contact-name">Your name</label><input id="contact-name" autoComplete="name" value={values.name} onChange={(event) => update('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} />{errors.name && <span className="field-error" id="contact-name-error" role="alert">{errors.name}</span>}</div>
      <div className="form-field"><label htmlFor="contact-email">Email address</label><input id="contact-email" type="email" autoComplete="email" value={values.email} onChange={(event) => update('email', event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} />{errors.email && <span className="field-error" id="contact-email-error" role="alert">{errors.email}</span>}</div>
      <div className="form-field"><label htmlFor="contact-phone">Mobile number <span>(optional)</span></label><input id="contact-phone" type="tel" autoComplete="tel" placeholder="0300-1234567" value={values.phone} onChange={(event) => update('phone', event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'contact-phone-error' : undefined} />{errors.phone && <span className="field-error" id="contact-phone-error" role="alert">{errors.phone}</span>}</div>
      <div className="form-field"><label htmlFor="contact-message">How can we help?</label><textarea id="contact-message" rows="5" value={values.message} onChange={(event) => update('message', event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} />{errors.message && <span className="field-error" id="contact-message-error" role="alert">{errors.message}</span>}</div>
      <button className="button button--primary" type="submit">Send message <Icon name="arrow" size={17} /></button>
      {sent && <p className="contact-success" role="status">Thanks, {values.name}. Your message has been received in this demo; it hasn’t been sent to a server.</p>}
    </form>
    <aside className="contact-details"><span className="eyebrow">Come say hello</span><h2>RoomNest Studio</h2><address>Office 12, Saddar<br />Rawalpindi, Pakistan</address><div><span>Call us</span><a href="tel:+92515550180">+92 51 555 0180</a></div><div><span>Email us</span><a href="mailto:hello@roomnest.pk">hello@roomnest.pk</a></div><div><span>Opening hours</span><p>Monday–Saturday<br />10:00 am–7:00 pm<br />Sunday: closed</p></div><p className="contact-delivery-note">Free delivery in Rawalpindi, Islamabad and Lahore.</p></aside></div>
    <section className="contact-faq"><span className="eyebrow">Quick answers</span><h2>Before you reach out.</h2><div className="faq-list"><details><summary>How can I check on my order?</summary><p>Sign in and open My Orders from your Profile to see your saved order details and current status.</p></details><details><summary>Which cities do you deliver to?</summary><p>We deliver to Rawalpindi, Islamabad, Lahore, Karachi, Peshawar and Faisalabad. Delivery is free in Rawalpindi, Islamabad and Lahore.</p></details><details><summary>Can I pay when my furniture arrives?</summary><p>Cash on Delivery is available at checkout. Bank Transfer and Card are shown as demo options in this project.</p></details></div></section>
  </main>
}

function NotFoundPage() {
  return <main className="page-shell not-found-page"><span className="eyebrow">404 · Page not found</span><h1>Looks like this room is empty.</h1><p>The page you’re looking for may have moved or no longer exists.</p><Link className="button button--primary" to="/">Back to Home <Icon name="arrow" size={17} /></Link></main>
}

function AppRoutes() {
  const location = useLocation()

  useEffect(() => {
    const productMatch = location.pathname.match(/^\/product\/([^/]+)$/)
    const product = productMatch ? products.find((item) => item.id === productMatch[1]) : null
    const profileTab = new URLSearchParams(location.search).get('tab')
    const titles = {
      '/': 'Home',
      '/shop': 'Shop furniture',
      '/login': 'Log in',
      '/signup': 'Create an account',
      '/search': 'Search results',
      '/room-preview': 'Room Preview',
      '/wishlist': 'Wishlist',
      '/cart': 'Your cart',
      '/checkout': 'Checkout',
      '/order-confirmation': 'Order confirmation',
      '/profile': profileTab === 'addresses' ? 'Saved addresses' : profileTab === 'settings' ? 'Account settings' : 'My orders',
      '/for-business': 'RoomNest for business',
      '/contact': 'Contact',
    }
    const title = productMatch ? product?.name || 'Product not found' : titles[location.pathname] || 'Page not found'
    document.title = `${title} | RoomNest`
  }, [location.pathname, location.search])

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      <div id="main-content" tabIndex="-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/room-preview" element={<RoomPreview />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutRoute />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/for-business" element={<ForBusinessPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
    </>
  )
}

function App() {
  return <BrowserRouter><StoreProvider><AppRoutes /></StoreProvider></BrowserRouter>
}

export default App
