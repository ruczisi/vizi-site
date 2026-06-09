import * as fs from 'fs'
import * as path from 'path'
import { parse } from 'yaml'
import { type ReportConfig } from './generators'

export interface ReportIndexItem {
  id: string
  title: string
  style: string
  published: boolean
}

export function buildReportsIndex(): ReportIndexItem[] {
  const reportsDir = 'reports'
  const reports: ReportIndexItem[] = []

  const dirs = fs.readdirSync(reportsDir).filter((f: string) =>
    fs.statSync(path.join(reportsDir, f)).isDirectory()
  )

  for (const dir of dirs) {
    const yamlPath = path.join(reportsDir, dir, 'report.yaml')
    if (fs.existsSync(yamlPath)) {
      const config = parse(fs.readFileSync(yamlPath, 'utf-8')) as ReportConfig
      reports.push({
        id: dir,
        title: config.page?.title || dir,
        style: config.page?.style || 'business',
        published: true,
      })
    }
  }

  return reports
}

export function writeReportsIndex(): void {
  const index = buildReportsIndex()
  const distDir = 'public'
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true })
  }
  fs.writeFileSync(path.join(distDir, 'reports-index.json'), JSON.stringify(index, null, 2))
  console.log(`Wrote ${index.length} report(s) to public/reports-index.json`)
}

// Run when executed directly
writeReportsIndex()
