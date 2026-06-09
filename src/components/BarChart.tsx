import Chart from './Chart'

interface BarChartProps {
  title?: string
  data: number[]
  xAxis: string[]
  color?: string
}

export default function BarChart({ title, data, xAxis, color }: BarChartProps) {
  return <Chart type="bar" title={title} data={data} xAxis={xAxis} color={color} />
}
