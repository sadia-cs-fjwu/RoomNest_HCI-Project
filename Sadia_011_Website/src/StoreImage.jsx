import { useState } from 'react'

const fallbackImage = '/images/product-fallback.svg'

function StoreImage({ src, alt = '', className = '', onLoad, onError, ...props }) {
  const [imageState, setImageState] = useState(() => ({
    source: src,
    imageSrc: src || fallbackImage,
    isLoading: true,
  }))
  const isCurrentSource = imageState.source === src
  const imageSrc = isCurrentSource ? imageState.imageSrc : src || fallbackImage
  const isLoading = isCurrentSource ? imageState.isLoading : true

  function handleLoad(event) {
    setImageState({ source: src, imageSrc, isLoading: false })
    onLoad?.(event)
  }

  function handleError(event) {
    if (imageSrc !== fallbackImage) {
      setImageState({ source: src, imageSrc: fallbackImage, isLoading: true })
      return
    }
    setImageState({ source: src, imageSrc: fallbackImage, isLoading: false })
    onError?.(event)
  }

  return (
    <img
      {...props}
      src={imageSrc}
      alt={alt}
      className={`${className} ${isLoading ? 'image-loading' : 'image-loaded'}`.trim()}
      onLoad={handleLoad}
      onError={handleError}
    />
  )
}

export default StoreImage
