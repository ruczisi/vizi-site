export * from './generators'
export * from './config'

export async function deploy(): Promise<void> {
  console.log('Deploying... (to be implemented)')
}

export async function preview(name?: string): Promise<void> {
  console.log(`Previewing ${name || 'all'}... (to be implemented)`)
}
