# Vizi 自动化部署方案

本文档提供多种自动化部署方案，从简单到高级，可根据需求选择。

---

## 📋 部署方式对比

| 方式 | 增量同步 | 自动化程度 | 适用场景 | 推荐指数 |
|------|---------|-----------|---------|---------|
| **宝塔面板手动** | ❌ | ⭐ | 偶尔部署 | ⭐⭐ |
| **FTP 上传** | ❌ | ⭐⭐ | 简单自动 | ⭐⭐ |
| **Rsync 增量** | ✅ | ⭐⭐⭐⭐⭐ | 最佳方案 | ⭐⭐⭐⭐⭐ |
| **Git + Webhook** | ✅ | ⭐⭐⭐⭐⭐ | 团队协作 | ⭐⭐⭐⭐⭐ |

---

## 🚀 推荐方案 1：Rsync 增量同步（最佳）

**优势：**
- ✅ 只传输变更的文件，首次 80MB，后续可能只有几 KB
- ✅ 智能删除远程多余文件
- ✅ 保持文件权限和属性
- ✅ 支持断点续传

### 安装 rsync

**Windows：**
```powershell
# 下载 cwRsync
# 地址: https://www.itefix.net/cwrsync
# 安装后添加到系统 PATH
```

**Mac：**
```bash
brew install rsync
```

**Linux：**
```bash
sudo apt-get install rsync
```

### 配置 SSH 免密登录

```powershell
# 1. 生成 SSH 密钥（如果还没有）
ssh-keygen -t ed25519 -C "vizi-deploy"

# 2. 复制公钥到服务器
ssh-copy-id root@121.5.178.115

# 3. 测试免密登录
ssh root@121.5.178.115 "echo 'SSH 配置成功'"
```

### 执行部署

```powershell
npm run deploy:rsync
```

**脚本流程：**
1. 清理并构建项目
2. 使用 rsync 增量同步到服务器
3. 自动重启 Nginx

---

## 🚀 推荐方案 2：宝塔 Webhook（推荐）

### 宝塔面板配置

1. **安装 Webhook 插件**
   - 宝塔面板 → 软件商店 → 安装「WebHook」

2. **创建 Webhook 脚本**
   ```bash
   #!/bin/bash
   cd /www/wwwroot/vizi
   git pull origin main
   npm install
   npm run build
   nginx -s reload
   echo "部署完成"
   ```

3. **本地推送代码**
   ```powershell
   git add .
   git commit -m "更新内容"
   git push origin main
   # 自动触发部署
   ```

---

## 🚀 方案 3：GitHub Actions 自动部署

创建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to Tencent Cloud

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build
      run: npm run build
    
    - name: Deploy to Server
      uses: appleboy/scp-action@master
      with:
        host: 121.5.178.115
        username: root
        password: ${{ secrets.SSH_PASSWORD }}
        source: "dist/"
        target: "/www/wwwroot/vizi"
    
    - name: Reload Nginx
      uses: appleboy/ssh-action@master
      with:
        host: 121.5.178.115
        username: root
        password: ${{ secrets.SSH_PASSWORD }}
        script: nginx -s reload
```

---

## 📦 方案 4：宝塔面板手动部署

```powershell
# 1. 本地构建
npm run build

# 2. 打包
tar -czvf dist.tar.gz dist/

# 3. 宝塔上传
# 登录 http://121.5.178.115:8888
# 文件 → 上传 → 解压
```

---

## 🔧 增量同步原理

```
首次部署:           后续部署:
dist/               dist/
├── index.html      ├── index.html (未变)
├── assets/         ├── assets/
│   ├── app.js      │   ├── app.js (部分变更)
│   ├── style.css   │   ├── style.css (未变)
│   └── images/     │   └── images/
│       └── ...     │       └── new.jpg (新增)

上传: 80MB          上传: 2MB (仅变更文件)
```

---

## 📝 部署脚本汇总

| 命令 | 说明 |
|------|------|
| `npm run build` | 仅构建 |
| `npm run deploy` | 手动部署向导 |
| `npm run deploy:ftp` | FTP 自动上传 |
| `npm run deploy:rsync` | **推荐：增量同步** |
| `npm run deploy:auto` | SSH 全自动部署 |

---

## 🎯 推荐配置

### 开发环境
```powershell
npm run dev        # 本地开发
```

### 生产部署
```powershell
npm run deploy:rsync    # 个人项目，增量同步
```

### 团队协作
```bash
# GitHub Actions 自动部署
git push origin main
# 自动触发部署
```

---

## 🔒 安全建议

1. **使用 SSH Key** 而非密码
2. **配置防火墙** 只开放必要端口
3. **定期备份** 重要数据
4. **使用 .env** 保护敏感信息

---

## 🐛 常见问题

### Q: Rsync 提示 command not found
**A:** 安装 cwRsync (Windows) 或 `brew install rsync` (Mac)

### Q: SSH 连接失败
**A:** 
```powershell
# 检查 SSH 服务
ssh root@121.5.178.115

# 检查防火墙
# 宝塔面板 → 安全 → 放行 22 端口
```

### Q: 增量同步不生效
**A:** 确保本地和远程文件时间戳正确
```powershell
rsync -avz --checksum ...    # 强制校验
```

---

**文档维护者**: Claude Code Agent
**最后更新**: 2026-06-09
