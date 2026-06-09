import { useParams } from 'react-router-dom'

export default function ReportTemplate() {
  const { reportId } = useParams<{ reportId: string }>()

  if (!reportId) return <div>Report ID not found</div>

  return (
    <div className="report-template">
      <h2>Report: {reportId}</h2>
      <p>This page is generated from the rule file: reports/{reportId}/report.yaml</p>
      <p>Use <code>vizi gen {reportId}</code> to generate the actual page.</p>
    </div>
  )
}
