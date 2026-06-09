import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface ChartProps {
  type: 'bar' | 'line' | 'pie'
  title?: string
  data: any[]
  xAxis?: string[]
  color?: string
  className?: string
}

export default function Chart({ type, title, data, xAxis, color, className }: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!chartRef.current) return
    const chart = echarts.init(chartRef.current)
    const option: any = {
      title: { text: title || '' },
      tooltip: {},
      grid: { left: '3%', right: '3%', bottom: '3%', containLabel: true },
    }

    if (type === 'bar' || type === 'line') {
      option.xAxis = { type: 'category', data: xAxis || [] }
      option.yAxis = { type: 'value' }
      option.series = [{
        type,
        data,
        itemStyle: { color: color || '#3b82f6' },
      }]
    } else if (type === 'pie') {
      option.series = [{
        type: 'pie',
        radius: '50%',
        data: data.map((d: any, i: number) => ({
          name: `Item ${i + 1}`,
          value: d,
        })),
      }]
    }

    chart.setOption(option)
    return () => chart.dispose()
  }, [type, data, xAxis, color])

  return <div ref={chartRef} className={`vizi-chart ${className || ''}`} style={{ width: '100%', height: '300px' }} />
}
