import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'

interface MapLocation {
  id: string
  name: string
  coordinate: [number, number]
  images: string[]
  description: string
}

interface GuangxiMapProps {
  title?: string
  locations: MapLocation[]
  onLocationClick?: (location: MapLocation) => void
}

export default function GuangxiMap({ title, locations, onLocationClick }: GuangxiMapProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)
  const [mapData, setMapData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // 优先加载本地 GeoJSON，失败则使用 CDN
    const loadMapData = async () => {
      try {
        setLoading(true)
        setError(null)

        // 先尝试本地文件
        let response = await fetch('/assets/guangxi.json')

        // 如果本地文件不存在，使用 CDN
        if (!response.ok) {
          console.log('本地地图数据不存在，使用 CDN...')
          response = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/450000_full.json')
        }

        if (!response.ok) {
          throw new Error('地图数据加载失败')
        }

        const geoJson = await response.json()
        setMapData(geoJson)
        echarts.registerMap('guangxi', geoJson)
        setLoading(false)
      } catch (err) {
        console.error('地图数据加载失败:', err)
        setError('地图数据加载失败，请刷新页面重试')
        setLoading(false)
      }
    }

    loadMapData()
  }, [])

  useEffect(() => {
    if (!mapData || !chartRef.current) return

    // 如果已有实例，先销毁
    if (chartInstance.current) {
      chartInstance.current.dispose()
    }

    // 创建新实例
    chartInstance.current = echarts.init(chartRef.current, undefined, {
      renderer: 'canvas'
    })

    const option = {
      title: {
        text: title || '广西产地仓分布',
        left: 'center',
        top: 20,
        textStyle: {
          fontSize: 24,
          fontWeight: 'bold',
          color: '#2D2D2D',
        },
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#B8963E',
        borderWidth: 1,
        textStyle: {
          color: '#333'
        },
        formatter: (params: any) => {
          if (params.data) {
            return `<div style="font-weight:bold;font-size:14px;margin-bottom:4px">${params.data.name}</div>
                    <div style="color:#666;font-size:12px">${params.data.description}</div>`
          }
          return params.name
        },
      },
      geo: {
        map: 'guangxi',
        roam: true,
        zoom: 1.1,
        center: [108.5, 24.0],
        aspectScale: 0.85,
        itemStyle: {
          areaColor: '#F5F0E8',
          borderColor: '#B8963E',
          borderWidth: 1.5,
        },
        emphasis: {
          itemStyle: {
            areaColor: '#E8DFD0',
            borderWidth: 2,
          },
          label: {
            show: true,
            color: '#333'
          }
        },
        label: {
          show: true,
          color: '#666',
          fontSize: 12
        }
      },
      series: [
        {
          type: 'scatter',
          coordinateSystem: 'geo',
          data: locations.map(loc => ({
            name: loc.name,
            value: loc.coordinate,
            description: loc.description,
            id: loc.id,
            images: loc.images,
          })),
          symbolSize: 18,
          symbol: 'pin',
          itemStyle: {
            color: '#0B5E4F',
            shadowBlur: 10,
            shadowColor: 'rgba(11, 94, 79, 0.5)',
          },
          emphasis: {
            itemStyle: {
              color: '#B8963E',
              shadowBlur: 20,
              shadowColor: 'rgba(184, 150, 62, 0.6)',
            },
            scale: 1.5,
          },
          label: {
            show: true,
            formatter: '{b}',
            position: 'top',
            fontSize: 13,
            fontWeight: 'bold',
            color: '#0B5E4F',
            backgroundColor: 'rgba(255,255,255,0.9)',
            padding: [4, 8],
            borderRadius: 4,
          },
        },
      ],
    }

    chartInstance.current.setOption(option)

    // 点击事件
    chartInstance.current.on('click', (params: any) => {
      if (params.data && onLocationClick) {
        const location = locations.find(l => l.id === params.data.id)
        if (location) {
          onLocationClick(location)
        }
      }
    })

    // 响应式 resize
    const handleResize = () => {
      chartInstance.current?.resize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chartInstance.current?.dispose()
      chartInstance.current = null
    }
  }, [mapData, locations, title, onLocationClick])

  // 加载状态
  if (loading) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        minHeight: '500px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#FAF7F2',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '3px solid #f3f3f3',
          borderTop: '3px solid #B8963E',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ color: '#666', fontSize: '14px' }}>正在加载地图数据...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  // 错误状态
  if (error) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        minHeight: '500px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#FAF7F2',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{ fontSize: '48px' }}>🗺️</div>
        <p style={{ color: '#666', fontSize: '16px' }}>{error}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 24px',
            background: '#B8963E',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          刷新页面
        </button>
      </div>
    )
  }

  return (
    <div
      ref={chartRef}
      className="guangxi-map"
      style={{
        width: '100%',
        height: '100%',
        background: '#FAF7F2',
        minHeight: '500px'
      }}
    />
  )
}
