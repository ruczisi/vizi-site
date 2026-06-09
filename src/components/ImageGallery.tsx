import { useState, useEffect, useCallback, useRef } from 'react'

interface ImageGalleryProps {
  images: string[]
  title?: string
  onClose?: () => void
}

// 生成缩略图路径（如果可用）
const getThumbnailPath = (originalPath: string): string => {
  // 这里假设有对应的缩略图，命名规则：原图.jpg -> 原图-thumb.jpg
  // 如果没有缩略图，返回原图
  return originalPath
}

export default function ImageGallery({ images, title, onClose }: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [imageError, setImageError] = useState<string | null>(null)
  const [preloadedImages, setPreloadedImages] = useState<Set<number>>(new Set([0]))
  const imageCache = useRef<Map<number, HTMLImageElement>>(new Map())

  const currentImage = images[currentIndex]

  // 预加载图片
  const preloadImage = useCallback((index: number) => {
    if (index < 0 || index >= images.length || preloadedImages.has(index)) return

    const img = new Image()
    img.src = images[index]
    img.onload = () => {
      imageCache.current.set(index, img)
      setPreloadedImages(prev => new Set([...prev, index]))
    }
  }, [images, preloadedImages])

  // 预加载当前图片和下一张
  useEffect(() => {
    preloadImage(currentIndex)
    // 预加载下一张
    if (currentIndex < images.length - 1) {
      preloadImage(currentIndex + 1)
    }
    // 预加载上一张（用于快速回退）
    if (currentIndex > 0) {
      preloadImage(currentIndex - 1)
    }
  }, [currentIndex, preloadImage])

  // 键盘事件处理
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault()
        if (currentIndex > 0) {
          setCurrentIndex(i => i - 1)
          setIsLoading(true)
          setImageError(null)
        }
        break
      case 'ArrowRight':
        e.preventDefault()
        if (currentIndex < images.length - 1) {
          setCurrentIndex(i => i + 1)
          setIsLoading(true)
          setImageError(null)
        }
        break
      case 'Escape':
        e.preventDefault()
        onClose?.()
        break
    }
  }, [currentIndex, images.length, onClose])

  // 监听键盘事件
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  // 切换图片时重置状态
  useEffect(() => {
    setIsLoading(!preloadedImages.has(currentIndex))
    setImageError(null)
  }, [currentIndex, preloadedImages])

  if (!images || images.length === 0) {
    return (
      <div className="gallery-empty">
        <div className="gallery-empty-icon">📷</div>
        <p>暂无图片</p>
      </div>
    )
  }

  return (
    <div className="gallery-overlay" onClick={onClose}>
      {/* 背景装饰 */}
      <div className="gallery-bg-decoration" />

      {/* 顶部工具栏 */}
      <div className="gallery-header">
        <div className="gallery-title-section">
          {title && <h3 className="gallery-title">{title}</h3>}
          <span className="gallery-counter">
            {currentIndex + 1} <span className="counter-separator">/</span> {images.length}
          </span>
        </div>
        <button className="gallery-close-btn" onClick={onClose} aria-label="关闭">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* 主图片区域 */}
      <div className="gallery-main" onClick={(e) => e.stopPropagation()}>
        {/* 左箭头 */}
        <button
          className={`gallery-nav gallery-nav-prev ${currentIndex === 0 ? 'disabled' : ''}`}
          onClick={() => {
            if (currentIndex > 0) {
              setCurrentIndex(i => i - 1)
            }
          }}
          disabled={currentIndex === 0}
          aria-label="上一张"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* 图片容器 */}
        <div className="gallery-image-container">
          {isLoading && (
            <div className="gallery-loading">
              <div className="loading-spinner" />
              <span>加载中...</span>
            </div>
          )}

          {imageError ? (
            <div className="gallery-error">
              <span className="error-icon">⚠️</span>
              <p>图片加载失败</p>
              <button
                className="retry-btn"
                onClick={() => {
                  setImageError(null)
                  setIsLoading(true)
                  preloadImage(currentIndex)
                }}
              >
                重试
              </button>
            </div>
          ) : (
            <img
              src={currentImage}
              alt={`图片 ${currentIndex + 1}`}
              className={`gallery-image ${isLoading ? 'loading' : ''}`}
              loading="eager"
              onLoad={() => setIsLoading(false)}
              onError={() => {
                setIsLoading(false)
                setImageError('加载失败')
              }}
            />
          )}
        </div>

        {/* 右箭头 */}
        <button
          className={`gallery-nav gallery-nav-next ${currentIndex === images.length - 1 ? 'disabled' : ''}`}
          onClick={() => {
            if (currentIndex < images.length - 1) {
              setCurrentIndex(i => i + 1)
            }
          }}
          disabled={currentIndex === images.length - 1}
          aria-label="下一张"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      {/* 底部缩略图导航 - 使用缩略图 */}
      <div className="gallery-thumbnails" onClick={(e) => e.stopPropagation()}>
        <div className="thumbnails-track">
          {images.map((src, index) => (
            <button
              key={index}
              className={`thumbnail ${index === currentIndex ? 'active' : ''} ${preloadedImages.has(index) ? 'loaded' : ''}`}
              onClick={() => {
                setCurrentIndex(index)
                setIsLoading(true)
                setImageError(null)
              }}
              aria-label={`跳转到第 ${index + 1} 张图片`}
            >
              <img
                src={getThumbnailPath(src)}
                alt={`缩略图 ${index + 1}`}
                loading="lazy"
              />
              {index === currentIndex && <div className="thumbnail-indicator" />}
              {!preloadedImages.has(index) && <div className="thumbnail-loading" />}
            </button>
          ))}
        </div>
      </div>

      {/* 底部提示 */}
      <div className="gallery-footer">
        <div className="gallery-hints">
          <span className="hint">
            <kbd>←</kbd> <kbd>→</kbd> 切换图片
          </span>
          <span className="hint">
            <kbd>ESC</kbd> 关闭
          </span>
        </div>
      </div>
    </div>
  )
}
