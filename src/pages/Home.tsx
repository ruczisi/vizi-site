import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export interface ReportItem {
  id: string
  title: string
  style: string
  published: boolean
}

export default function Home() {
  const [reports, setReports] = useState<ReportItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/reports-index.json')
      .then((r) => r.json())
      .then((data: ReportItem[]) => {
        setReports(data)
        setLoading(false)
      })
      .catch(() => {
        setReports([])
        setLoading(false)
      })
  }, [])

  if (loading) return <div>加载中...</div>

  return (
    <div className="home-page">
      <header>
        <h1>Vizi</h1>
        <p>在线展示平台</p>
      </header>
      <main>
        <h2>报告目录</h2>
        {reports.map((r) => (
          <Link key={r.id} to={`/${r.id}`} className="report-card">
            <h3>{r.title}</h3>
            <span className="style-tag">{r.style}</span>
          </Link>
        ))}
        {reports.length === 0 && <p>暂无报告</p>}
      </main>
    </div>
  )
}
