import Chart from './Chart'

interface LineChartProps {
  title?: string
  data: number[]
  xAxis: string[]
  color?: string
}

export default function LineChart({ title, data, xAxis, color }: LineChartProps) {
  return <Chart type="line" title={title} data={data} xAxis={xAxis} color={color} />
}
