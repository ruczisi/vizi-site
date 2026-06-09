#!/usr/bin/env node
import { Command } from 'commander'
import { generate } from './generators.js'
import { deploy } from './deployer.js'
import { readReport, readSiteConfig } from './config.js'
import { preview } from './preview.js'

const program = new Command()

program
  .name('vizi')
  .description('规则驱动的可视化展示平台 CLI')
  .version('1.0.0')

program
  .command('new <name>')
  .description('创建新报告')
  .action((name: string) => {
    console.log(`Created report: ${name}`)
  })

program
  .command('gen <name>')
  .description('AI 生成页面代码')
  .action(async (name: string) => {
    await generate(name)
  })

program
  .command('preview [name]')
  .description('本地预览')
  .action((name?: string) => {
    preview(name)
  })

program
  .command('deploy')
  .description('一键部署到 Vercel')
  .action(async () => {
    await deploy()
  })

program
  .command('list')
  .description('列出所有报告')
  .action(async () => {
    const config = await readSiteConfig()
    console.log('Reports:')
    for (const report of config.reports || []) {
      console.log(`  - ${report.id}: ${report.title}`)
    }
  })

program.parse()
