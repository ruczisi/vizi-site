# Vizi 自动部署指南

## 快速开始

### 方式1: 一键自动部署（推荐）

```powershell
npm run deploy:auto
```

### 方式2: 手动部署

```powershell
# 1. 构建
npm run build

# 2. 打包
npm run deploy
```

然后按照提示在宝塔面板上传。

---

## 配置 SSH 密钥（用于自动部署）

### 步骤1: 生成 SSH 密钥

在本地 PowerShell 运行：

```powershell
# 生成密钥（如果还没有）
ssh-keygen -t ed25519 -C "vizi-deploy"

# 按回车使用默认路径
# 不需要设置密码（直接回车）
```

### 步骤2: 上传公钥到服务器

```powershell
# 复制公钥内容
cat ~/.ssh/id_ed25519.pub

# 或者
cat C:\Users\你的用户名\.ssh\id_ed25519.pub
```

在服务器上执行：
```bash
# 创建 .ssh 目录
mkdir -p ~/.ssh

# 添加公钥
echo "你的公钥内容" >> ~/.ssh/authorized_keys

# 设置权限
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

### 步骤3: 测试连接

```powershell
ssh root@121.5.178.115
# 应该不需要密码就能登录
```

---

## 部署流程说明

### 自动部署脚本 (deploy-auto.ps1) 流程：

1. **清理** - 删除旧的 dist 目录
2. **构建** - 运行 `npm run build`
3. **打包** - 压缩 dist 为 deploy.zip
4. **备份** - 在服务器备份旧版本
5. **上传** - SCP 上传到 /tmp/
6. **解压** - 解压到 /www/wwwroot/vizi/
7. **权限** - 设置 www:www 权限
8. **重启** - 重载 Nginx

### 手动部署流程：

1. 本地运行 `npm run build`
2. 打包 dist 文件夹
3. 登录宝塔面板
4. 上传并解压
5. 重启 Nginx

---

## 目录结构

```
服务器: /www/wwwroot/vizi/
├── index.html
├── assets/
│   ├── guangxi.json      # 广西地图数据
│   ├── images/           # 图片资源
│   └── ...
```

---

## 故障排查

### 自动部署失败

**检查 SSH 连接：**
```powershell
ssh root@121.5.178.115 "echo 'SSH OK'"
```

**检查目录权限：**
```bash
ls -la /www/wwwroot/
```

### 页面 404

检查 Nginx 配置：
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 图片不显示

检查图片路径是否为英文。

---

## 安全建议

1. **使用 SSH 密钥** 而非密码登录
2. **定期备份** 旧版本（脚本自动备份）
3. **限制 SSH 访问** IP 白名单

---

**详细文档**: [AGENTS.md](./AGENTS.md)
