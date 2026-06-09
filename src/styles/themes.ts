export interface Theme {
  name: string
  fonts: { heading: string; body: string }
  colors: { primary: string; secondary: string; background: string; text: string }
  spacing: string
}

export const themes: Record<string, Theme> = {
  shanyuanguan: {
    name: '膳本源风',
    fonts: { heading: 'Noto Serif SC, "Source Han Serif SC", Georgia, serif', body: 'Source Han Sans SC, system-ui, sans-serif' },
    colors: { primary: '#B8963E', secondary: '#0B5E4F', background: '#FAF7F2', text: '#2D2D2D' },
    spacing: '1.25rem',
  },
  business: {
    name: 'business',
    fonts: { heading: 'Inter, system-ui, sans-serif', body: 'Source Han Sans SC, system-ui, sans-serif' },
    colors: { primary: '#1e3a5f', secondary: '#3b82f6', background: '#ffffff', text: '#1f2937' },
    spacing: '1rem',
  },
  tech: {
    name: 'tech',
    fonts: { heading: 'JetBrains Mono, monospace', body: 'Noto Sans SC, system-ui, sans-serif' },
    colors: { primary: '#00ffaa', secondary: '#7c3aed', background: '#0f172a', text: '#e2e8f0' },
    spacing: '1.25rem',
  },
  magazine: {
    name: 'magazine',
    fonts: { heading: 'Georgia, serif', body: 'Source Han Sans SC, system-ui, sans-serif' },
    colors: { primary: '#111827', secondary: '#78716c', background: '#fafaf9', text: '#1c1917' },
    spacing: '1.5rem',
  },
}
