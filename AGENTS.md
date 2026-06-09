# Vizi 展示平台 - 开发流程文档

> 本文档定义了 Vizi 展示平台的完整开发、构建和部署流程。
> 启动任何 Agent 后，请参考此文档添加新的展示页面。

---

## 📋 项目概述

**Vizi** 是一个基于 Vite + React + TypeScript 的展示平台，用于创建膳本源集团等业务的可视化展示页面。

**技术栈：**
- **前端框架**: Vite 6.x + React 18 + TypeScript 5.x
- **UI 组件**: 自定义 CSS + ECharts (地图)
- **构建工具**: Vite
- **部署方式**: 静态文件部署到腾讯云服务器

---

## 🏗️ 项目结构

```
src-code/
├── src/
│   ├── components/          # 可复用组件
│   │   ├── GuangxiMap.tsx   # 广西地图组件
│   │   ├── ImageGallery.tsx # 图片画廊组件
│   │   └── ReportCard.tsx   # 报告卡片组件
│   ├── pages/               # 页面组件
│   │   └── shanyuangu-cang/ # 膳本源产地仓展示页
│   │       └── index.tsx
│   ├── App.tsx              # 主应用组件
│   ├── main.tsx             # 入口文件
│   └── index.css            # 全局样式
├── public/
│   └── assets/              # 静态资源
│       ├── images/          # 图片文件夹
│       │   ├── beiliu/     # 北流产地仓图片
│       │   ├── pingnan/    # 平南产地仓图片
│       │   ├── rongxian/   # 容县产地仓图片
│       │   └── tiandong/   # 田东产地仓图片
│       ├── guangxi.json    # 广西地图 GeoJSON
│       └── shanyuangu-logo.png
├── reports/                 # YAML 报告配置（预留）
├── scripts/
│   ├── build-reports-index.ts
│   ├── vizi-cli.ts
│   └── deploy.ps1          # 部署脚本
├── dist/                    # 构建输出目录
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 🚀 快速开始

### 1. 环境要求

- **Node.js**: 18.x 或更高
- **npm**: 9.x 或更高
- **PowerShell**: 7.x（用于部署脚本）

### 2. 安装依赖

```powershell
cd src-code
npm install
```

### 3. 本地开发

```powershell
npm run dev
```

访问 `http://localhost:5173`

### 4. 构建生产版本

```powershell
npm run build
```

### 5. 自动部署

```powershell
npm run deploy
```

---

## 📄 添加新展示页面流程

### 步骤 1: 创建页面组件

在 `src/pages/` 下创建新文件夹：

```
src/pages/your-page/
└── index.tsx
```

**页面模板：**

```tsx
import { useState, useEffect, useCallback } from 'react'
import GuangxiMap from '@/components/GuangxiMap'
import ImageGallery from '@/components/ImageGallery'

interface LocationData {
  id: string
  name: string
  coordinate: [number, number]
  images: string[]
  description: string
}

const locations: LocationData[] = [
  {
    id: 'location-id',
    name: '地点名称',
    coordinate: [经度, 纬度],
    images: [
      '/assets/images/folder/image1.jpg',
      '/assets/images/folder/image2.jpg',
    ],
    description: '地点描述',
  },
  // 更多地点...
]

const TOTAL_SLIDES = 3

export default function YourPage() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null)

  // 键盘导航
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (selectedLocation) return

    switch (e.key) {
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault()
        setCurrentSlide(prev => Math.max(0, prev - 1))
        break
      case 'ArrowDown':
      case 'PageDown':
      case ' ':
        e.preventDefault()
        setCurrentSlide(prev => Math.min(TOTAL_SLIDES - 1, prev + 1))
        break
    }
  }, [selectedLocation])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  useEffect(() => {
    const slide = document.getElementById(`slide-${currentSlide}`)
    if (slide) {
      slide.scrollIntoView({ behavior: 'smooth' })
    }
  }, [currentSlide])

  return (
    <div className="report-page presentation-mode">
      {/* 幻灯片内容 */}
    </div>
  )
}
```

### 步骤 2: 添加路由

编辑 `src/App.tsx`，添加新页面路由：

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import YourPage from './pages/your-page'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/your-page" element={<YourPage />} />
      </Routes>
    </BrowserRouter>
  )
}
```

### 步骤 3: 准备图片资源

1. **创建图片文件夹**（使用英文/拼音）：
   ```
   public/assets/images/your-folder/
   ```

2. **图片命名规范**（英文/拼音）：
   - ✅ `gate.jpg`, `sorting-area.jpg`, `cold-storage.jpg`
   - ❌ `大门.jpg`, `分拣处.jpg`（中文路径会导致服务器乱码）

3. **更新代码中的图片路径**：
   ```tsx
   images: [
     '/assets/images/your-folder/image1.jpg',
     '/assets/images/your-folder/image2.jpg',
   ]
   ```

### 步骤 4: 添加样式（可选）

在 `src/index.css` 中添加自定义样式：

```css
.your-page {
  /* 自定义样式 */
}
```

### 步骤 5: 构建并部署

```powershell
# 1. 构建
npm run build

# 2. 自动部署
npm run deploy
```

---

## 🎨 组件使用指南

### GuangxiMap - 广西地图

```tsx
<GuangxiMap
  title="地图标题"
  locations={locations}
  onLocationClick={setSelectedLocation}
/>
```

**属性：**
- `title`: 地图标题（可选）
- `locations`: 地点数据数组
- `onLocationClick`: 点击地点回调函数

### ImageGallery - 图片画廊

```tsx
<ImageGallery
  images={location.images}
  title={location.name}
  onClose={() => setSelectedLocation(null)}
/>
```

**特性：**
- 预加载前后图片
- 键盘导航（← → 切换，ESC 关闭）
- 缩略图导航
- 优雅的加载动画

---

## 🔧 开发规范

### 1. 文件命名

- **组件**: PascalCase (`GuangxiMap.tsx`)
- **页面**: index.tsx（放在文件夹内）
- **工具函数**: camelCase (`utils.ts`)
- **样式**: kebab-case (`shanyuanguan.css`)

### 2. 图片资源

- **路径**: 使用英文或拼音
- **格式**: JPG（照片）或 PNG（Logo）
- **命名**: 小写，用连字符分隔
- **大小**: 建议压缩到 500KB 以下

### 3. 代码风格

- 使用 TypeScript 严格模式
- 组件使用函数式组件 + Hooks
- 事件处理使用 `useCallback`
- 避免使用 `any` 类型

### 4. 提交规范

```
feat: 添加新页面 xxx
fix: 修复图片加载问题
docs: 更新文档
style: 调整样式
refactor: 重构组件
```

---

## 🚀 部署流程

### 服务器配置

**宝塔面板配置：**

1. **网站设置** → 配置文件：
   ```nginx
   server {
       listen 80;
       server_name 121.5.178.115;
       root /www/wwwroot/vizi;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       location /assets/ {
           expires 30d;
           add_header Cache-Control "public, immutable";
       }
   }
   ```

2. **目录结构**（服务器上）：
   ```
   /www/wwwroot/vizi/
   ├── index.html
   ├── assets/
   │   ├── guangxi.json
   │   ├── images/
   │   └── ...
   ```

### 自动部署脚本

**运行部署命令：**

```powershell
npm run deploy
```

**脚本功能：**
1. 自动构建项目 (`npm run build`)
2. 打包 dist 目录
3. 通过 SSH 上传到服务器
4. 自动解压并清理旧文件
5. 重启 Nginx

---

## 📊 性能优化

### 1. 图片优化

```powershell
# 使用 tinypng 压缩图片
npm install -g tinypng-cli
tinypng public/assets/images/**/*
```

### 2. 代码分割

大组件使用懒加载：

```tsx
import { lazy, Suspense } from 'react'
const HeavyComponent = lazy(() => import('./HeavyComponent'))

<Suspense fallback={<Loading />}>
  <HeavyComponent />
</Suspense>
```

### 3. 缓存策略

- HTML: `no-cache`（确保更新生效）
- JS/CSS: `immutable`（长期缓存）
- 图片: `30d`（适度缓存）

---

## 🐛 常见问题

### 1. 图片显示乱码

**原因**: 中文路径在 Linux 服务器上显示乱码

**解决**: 所有图片路径使用英文/拼音

### 2. 地图加载失败

**原因**: 网络问题导致 GeoJSON 无法加载

**解决**: 使用本地 `guangxi.json` 文件

### 3. 页面刷新 404

**原因**: Nginx 未配置 SPA 路由

**解决**: 添加 `try_files $uri $uri/ /index.html;`

### 4. 图片加载慢

**原因**: 原图太大

**解决**: 
- 压缩图片
- 使用预加载
- 添加加载动画

---

## 📞 联系与支持

**服务器信息：**
- IP: `121.5.178.115`
- 宝塔面板: `http://121.5.178.115:8888/tencentcloud`

**本地项目路径：**
```
E:\华为家庭存储\report\src-code
```

---

## 📝 更新日志

### v1.0.0 (2026-06-09)
- ✅ 初始版本
- ✅ 膳本源产地仓展示页
- ✅ 广西地图 + 图片画廊
- ✅ 自动部署脚本
- ✅ 完整开发文档

---

**文档维护者**: Claude Code Agent
**最后更新**: 2026-06-09
