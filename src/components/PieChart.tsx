import Chart from './Chart'

interface PieChartProps {
  title?: string
  data: { name: string; value: number }[]
  color?: string
}

export default function PieChart({ title, data }: PieChartProps) {
  return <Chart type="pie" title={title} data={data as any[]} />
}
