import { useState, useEffect, useCallback } from 'react'
import GuangxiMap from '@/components/GuangxiMap'
import ImageGallery from '@/components/ImageGallery'

interface LocationData {
  id: string
  name: string
  coordinate: [number, number]
  images: string[]
  description: string
}

const locations: LocationData[] = [
  {
    id: 'beiliu',
    name: '北流产地仓',
    coordinate: [110.3, 22.7],
    images: [
      '/assets/images/beiliu/gate.jpg',
      '/assets/images/beiliu/sorting-warehouse.jpg',
      '/assets/images/beiliu/sorting-area-1.jpg',
      '/assets/images/beiliu/sorting-area-2.jpg',
      '/assets/images/beiliu/sorting-area-3.jpg',
      '/assets/images/beiliu/testing-room.jpg',
      '/assets/images/beiliu/cold-storage.jpg',
      '/assets/images/beiliu/cold-storage-2.jpg',
      '/assets/images/beiliu/turnover-baskets.jpg',
    ],
    description: '北流产地仓，桂东南核心产区产地仓，覆盖玉林及周边区域，配备现代化分拣线、检测室和冷库设施，实现农产品标准化处理与冷链物流配送',
  },
  {
    id: 'pingnan',
    name: '平南产地仓',
    coordinate: [110.4, 23.5],
    images: [
      '/assets/images/pingnan/1fd4017c220cac766c30ac8fcf354474.jpg',
      '/assets/images/pingnan/2ab1b3805bd5e56ebc5868db5133599d.jpg',
      '/assets/images/pingnan/58b07ec577bc3a1cc56ac957d22a75e8.jpg',
      '/assets/images/pingnan/804035e4fedeca8302a276194c3ee171.jpg',
      '/assets/images/pingnan/a65dbf6632b63ae84b2a94d12a73620f.jpg',
      '/assets/images/pingnan/ae7a48c30e8971b43e5ad343509dafc9.jpg',
      '/assets/images/pingnan/b747a09b916c366c87e98ebe016548d8.jpg',
      '/assets/images/pingnan/c3c6724b547336d853e9888deecf1865.jpg',
      '/assets/images/pingnan/e5a31841f62fa333d6b9ccc84d932db6.jpg',
      '/assets/images/pingnan/ece781f140421872c7fa9f55502fcd77.jpg',
      '/assets/images/pingnan/efe10111e2bdd06a1261caca6cc46f95.jpg',
    ],
    description: '平南产地仓，桂东南地区产地仓，服务贵港及周边桂东南区域，设施完善，是连接珠三角农产品市场的重要枢纽',
  },
  {
    id: 'rongxian',
    name: '容县产地仓',
    coordinate: [110.5, 22.8],
    images: [
      '/assets/images/rongxian/sorting-area.jpg',
      '/assets/images/rongxian/inspection-1.jpg',
      '/assets/images/rongxian/testing-room.jpg',
      '/assets/images/rongxian/cold-storage.jpg',
      '/assets/images/rongxian/cold-storage-1.jpg',
      '/assets/images/rongxian/perimeter.jpg',
    ],
    description: '容县产地仓，作为平南产地仓的辅助产地仓，辐射容县及邻近县域，提供全方位农产品预处理与暂存服务，完善桂东南供应链网络',
  },
  {
    id: 'tiandong',
    name: '田东产地仓',
    coordinate: [107.1, 23.7],
    images: [
      '/assets/images/tiandong/21d3ebbf99173a30b6420241c2dbfc6d.jpg',
      '/assets/images/tiandong/35b0bf9d99a285a888064184bc62a0c7.jpg',
      '/assets/images/tiandong/4e32dd57e653e10256c5544d660844bc.jpg',
      '/assets/images/tiandong/7307a446cda9a7ba95b757786d068444.jpg',
      '/assets/images/tiandong/e466c23417dd7e13c4b6a9956ccc2500.jpg',
      '/assets/images/tiandong/ee43d3a75c8c285491e66f1ca942b2a8.jpg',
      '/assets/images/tiandong/f23ee585258ff5d171f61dcfaa1364fc.jpg',
    ],
    description: '田东产地仓，覆盖百色及桂西北地区，是广西西部区域的重要农产品集散枢纽，服务革命老区特色农产品外销',
  },
  {
    id: 'xingan',
    name: '兴安产地仓',
    coordinate: [110.6, 25.6],
    images: [
      '/assets/images/xingan/04f100fd10bf6dd9016aa6cac48a4599.jpg',
      '/assets/images/xingan/20b5e29f6b775ff9c669ec7e07be75f5.jpg',
      '/assets/images/xingan/4359746dbbf4c4dc98e3d24b862efcb1.jpg',
      '/assets/images/xingan/8918bd875757746b866820e0e5085667.jpg',
      '/assets/images/xingan/8bb87366aee1430f56c5ee80728c3e7c.jpg',
      '/assets/images/xingan/ac51fe60bfdfc1e7d1472762e83a47ed.jpg',
      '/assets/images/xingan/b9ce7e1937fcbb53acfb477a4c7d2874.jpg',
      '/assets/images/xingan/bf0741e54dd989bd2f60da126f992d3f.jpg',
      '/assets/images/xingan/cd8021c3345b25302f9609246514d46b.jpg',
      '/assets/images/xingan/d17174fc5e82b1cb2edb3485eea223ec.jpg',
      '/assets/images/xingan/d77153441ba43fdeba846d4f57913af8.jpg',
      '/assets/images/xingan/d9af6c673731513de8148471ea4eb73d.jpg',
      '/assets/images/xingan/e19534c1384cfd0ce44eb2e519f18094.jpg',
    ],
    description: '兴安县产地仓，位于桂林市北部，是桂北区域重要的农产品集散中心',
  },
]

const TOTAL_SLIDES = 3

export default function Report() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null)

  // 键盘导航
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (selectedLocation) return // 弹窗打开时不响应

    switch (e.key) {
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault()
        setCurrentSlide(prev => Math.max(0, prev - 1))
        break
      case 'ArrowDown':
      case 'PageDown':
      case ' ':
        e.preventDefault()
        setCurrentSlide(prev => Math.min(TOTAL_SLIDES - 1, prev + 1))
        break
      case 'Home':
        e.preventDefault()
        setCurrentSlide(0)
        break
      case 'End':
        e.preventDefault()
        setCurrentSlide(TOTAL_SLIDES - 1)
        break
    }
  }, [selectedLocation])

  // 监听键盘事件
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  // 滚动到当前幻灯片
  useEffect(() => {
    const slide = document.getElementById(`slide-${currentSlide}`)
    if (slide) {
      slide.scrollIntoView({ behavior: 'smooth' })
    }
  }, [currentSlide])

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  return (
    <div data-theme="shanyuanguan" className="report-page shanyuangu-cang presentation-mode">
      {/* 页面指示器 */}
      <div className="slide-indicator">
        {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
          <button
            key={i}
            className={`indicator-dot ${i === currentSlide ? 'active' : ''}`}
            onClick={() => goToSlide(i)}
            title={`第 ${i + 1} 页`}
          />
        ))}
      </div>

      {/* 页码显示 */}
      <div className="page-number">
        {currentSlide + 1} / {TOTAL_SLIDES}
      </div>

      {/* 操作提示 */}
      <div className="nav-hint">
        ↑↓ 切换页面
      </div>

      {/* 第一段：封面 */}
      <section id="slide-0" className="slide slide-fullscreen cover-section">
        <div className="cover-content">
          <div className="logo-area">
            <img
              src="/assets/shanyuangu-logo.png"
              alt="膳本源集团"
              className="logo-image"
            />
          </div>
          <h1 className="vizi-heading main-title">膳本源集团</h1>
          <h2 className="vizi-heading sub-title">数字化产地仓网络</h2>
          <p className="vizi-text tagline">产地仓+冷链物流+数字平台 · 三端一体供应链服务体系</p>
          <div className="cover-stats">
            <div className="stat-item">
              <span className="stat-number">5</span>
              <span className="stat-label">大核心产区覆盖</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">全</span>
              <span className="stat-label">链路数字化管理</span>
            </div>
          </div>
          <div className="scroll-hint">
            <span>↓ 按向下键继续</span>
          </div>
        </div>
      </section>

      {/* 第二段：地图（全屏） */}
      <section id="slide-1" className="slide slide-fullscreen map-section-full">
        <div className="map-fullscreen-wrapper">
          <GuangxiMap
            title=""
            locations={locations}
            onLocationClick={setSelectedLocation}
          />
        </div>
        <div className="map-overlay-info">
          <h2>产地仓分布</h2>
          <p>点击标记查看详情 · 按↓键继续</p>
        </div>
      </section>

      {/* 第三段：产地仓卡片列表 */}
      <section id="slide-2" className="slide slide-fullscreen cards-section">
        <div className="slide-header">
          <h2 className="vizi-heading">五大产地仓网络</h2>
          <p className="vizi-text slide-desc">覆盖广西桂北、桂东南、桂西北、桂西核心产区</p>
        </div>
        <div className="cards-grid">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className="location-card-large"
              onClick={() => setSelectedLocation(loc)}
            >
              <div className="card-header">
                <h3 className="card-title">{loc.name}</h3>
                <span className="card-badge">{loc.images.length} 张照片</span>
              </div>
              <p className="card-description">{loc.description}</p>
              <div className="card-footer">
                <span className="card-action">点击查看 →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 弹窗 */}
      {selectedLocation && (
        <div className="location-modal" onClick={() => setSelectedLocation(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{selectedLocation.name}</h2>
              <button className="close-btn" onClick={() => setSelectedLocation(null)}>
                ×
              </button>
            </div>
            <p className="modal-desc">{selectedLocation.description}</p>
            <ImageGallery
              images={selectedLocation.images}
              title={selectedLocation.name}
              onClose={() => setSelectedLocation(null)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
