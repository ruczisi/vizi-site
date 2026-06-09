# Git + Webhook 自动化部署指南（宝塔面板版）

> 最优雅的自动化部署方案：本地 push → 宝塔自动拉取 → 自动构建 → 自动部署

---

## 🎯 方案架构

```
┌─────────────┐     push      ┌─────────────┐     webhook    ┌─────────────┐
│  本地开发   │ ────────────→ │  GitHub/    │ ────────────→ │  宝塔面板   │
│  (VSCode)   │               │  Gitee      │               │  (服务器)   │
└─────────────┘               └─────────────┘               └──────┬──────┘
                                                                     │
                                                                     ▼
                                                              ┌─────────────┐
                                                              │  自动构建   │
                                                              │  npm build  │
                                                              └──────┬──────┘
                                                                     │
                                                                     ▼
                                                              ┌─────────────┐
                                                              │  自动部署   │
                                                              │  nginx      │
                                                              └─────────────┘
```

**流程：**
1. 本地修改代码 → `git push`
2. GitHub/Gitee 收到推送
3. 触发 Webhook → 通知宝塔面板
4. 宝塔自动执行：拉取代码 → 构建 → 部署 → 重启 Nginx
5. 完成！访问网站即可看到更新

---

## 📋 前置条件

1. ✅ 代码已推送到 GitHub/Gitee
2. ✅ 宝塔面板已安装「WebHook」插件
3. ✅ 服务器已安装 Node.js

---

## 🔧 配置步骤

### 步骤 1：初始化 Git 仓库

```powershell
# 进入项目目录
cd E:\华为家庭存储\report\src-code

# 初始化 Git（如果还没初始化）
git init

# 添加远程仓库（以 GitHub 为例）
git remote add origin https://github.com/yourusername/vizi-site.git

# 提交代码
git add .
git commit -m "Initial commit"
git push -u origin main
```

---

### 步骤 2：宝塔面板配置

#### 2.1 安装 WebHook 插件

1. 登录宝塔面板：`http://121.5.178.115:8888/tencentcloud`
2. 左侧菜单 → 「软件商店」
3. 搜索「WebHook」→ 点击「安装」

#### 2.2 创建 WebHook 脚本

1. 宝塔面板 → 「WebHook」→ 「添加」
2. 填写信息：
   - **名称**: Vizi-Auto-Deploy
   - **执行脚本**:

```bash
#!/bin/bash
# Vizi 自动部署脚本

echo "========================================"
echo "开始执行自动部署"
echo "时间: $(date)"
echo "========================================"

# 进入项目目录
cd /www/wwwroot/vizi

# 拉取最新代码
echo "[1/4] 拉取最新代码..."
git pull origin main
if [ $? -ne 0 ]; then
    echo "✗ Git 拉取失败"
    exit 1
fi
echo "✓ 代码拉取成功"

# 安装依赖
echo "[2/4] 安装依赖..."
npm install
if [ $? -ne 0 ]; then
    echo "✗ 依赖安装失败"
    exit 1
fi
echo "✓ 依赖安装成功"

# 构建项目
echo "[3/4] 构建项目..."
npm run build
if [ $? -ne 0 ]; then
    echo "✗ 构建失败"
    exit 1
fi
echo "✓ 构建成功"

# 复制构建结果到网站根目录（如果是构建到 dist）
echo "[4/4] 部署到网站目录..."
rm -rf /www/wwwroot/vizi-backup
mv /www/wwwroot/vizi /www/wwwroot/vizi-backup
cp -r /www/wwwroot/vizi/dist /www/wwwroot/vizi
echo "✓ 部署完成"

# 重启 Nginx
echo "重启 Nginx..."
nginx -s reload
echo "✓ Nginx 重启成功"

echo ""
echo "========================================"
echo "✓ 自动部署完成!"
echo "时间: $(date)"
echo "========================================"
```

3. 点击「提交」

#### 2.3 获取 Webhook URL

创建成功后，宝塔会显示 Webhook URL：
```
http://121.5.178.115:8888/hook?access_key=xxxxxxxxxx&param=xxxx
```

**复制这个 URL，下一步要用！**

---

### 步骤 3：GitHub/Gitee 配置 Webhook

#### GitHub 配置

1. 打开 GitHub 仓库 → Settings → Webhooks
2. 点击「Add webhook」
3. 填写：
   - **Payload URL**: 宝塔给的 Webhook URL
   - **Content type**: `application/json`
   - **Secret**: 留空（或填写密钥）
   - **Which events?**: 选择「Just the push event」
4. 点击「Add webhook」

#### Gitee 配置

1. 打开 Gitee 仓库 → 管理 → WebHooks
2. 点击「添加 WebHook」
3. 填写：
   - **URL**: 宝塔给的 Webhook URL
   - **密码/密钥**: 留空
   - **事件**: 勾选「Push」
4. 点击「添加」

---

### 步骤 4：服务器初始化配置

SSH 登录服务器，初始化项目目录：

```bash
# 进入网站目录
cd /www/wwwroot/

# 克隆代码仓库（如果还没有）
git clone https://github.com/yourusername/vizi-site.git vizi

# 进入项目目录
cd vizi

# 安装依赖
npm install

# 构建项目
npm run build

# 如果网站根目录是 dist，创建软链接
# 或者修改宝塔网站配置指向 dist 目录
```

**修改宝塔网站根目录：**
1. 宝塔 → 网站 → vizi → 设置
2. 网站目录 → 修改为 `/www/wwwroot/vizi/dist`
3. 保存

---

## 🚀 使用方式

### 本地开发

```powershell
# 1. 修改代码
# ... 编辑文件 ...

# 2. 提交并推送
git add .
git commit -m "更新内容"
git push origin main

# 3. 自动部署完成！
# 访问 http://121.5.178.115/ 即可看到更新
```

---

## 📊 部署状态查看

### 查看 Webhook 执行日志

1. 宝塔面板 → 「WebHook」
2. 找到 Vizi-Auto-Deploy
3. 点击「日志」查看执行记录

### 日志示例

```
========================================
开始执行自动部署
时间: Mon Jun 09 15:30:00 CST 2026
========================================
[1/4] 拉取最新代码...
From github.com:xxx/vizi-site
 * branch            main       -> FETCH_HEAD
Updating a1b2c3d..e4f5g6h
✓ 代码拉取成功
[2/4] 安装依赖...
✓ 依赖安装成功
[3/4] 构建项目...
✓ 构建成功
[4/4] 部署到网站目录...
✓ 部署完成
重启 Nginx...
✓ Nginx 重启成功

========================================
✓ 自动部署完成!
时间: Mon Jun 09 15:32:15 CST 2026
========================================
```

---

## 🔒 安全配置

### 1. 添加访问密钥

宝塔 WebHook 支持 access_key 验证：

**宝塔脚本修改：**
```bash
#!/bin/bash
# 验证密钥
if [ "$1" != "your-secret-key" ]; then
    echo "Unauthorized"
    exit 1
fi
# ... 后续脚本
```

**Webhook URL：**
```
http://121.5.178.115:8888/hook?access_key=xxxxxxxxxx&param=your-secret-key
```

### 2. IP 白名单

GitHub Webhook IP 范围：
- 140.82.112.0/20
- 185.199.108.0/22
- ...

宝塔面板 → 安全 → 放行这些 IP

---

## 🐛 故障排查

### 问题 1：Webhook 不触发

**检查：**
```bash
# 手动测试 Webhook URL
curl "http://121.5.178.115:8888/hook?access_key=xxx"

# 应该返回执行结果
```

### 问题 2：Git 拉取失败

**解决：**
```bash
# SSH 登录服务器
cd /www/wwwroot/vizi

# 手动测试 git pull
git pull origin main

# 如果是权限问题，配置 Git 凭据
git config --global user.name "Your Name"
git config --global user.email "your@email.com"

# 如果是仓库不存在，重新克隆
rm -rf /www/wwwroot/vizi
git clone https://github.com/xxx/vizi-site.git /www/wwwroot/vizi
```

### 问题 3：构建失败

**解决：**
```bash
# 检查 Node.js 版本
node -v  # 需要 18+

# 手动执行构建
cd /www/wwwroot/vizi
npm run build

# 查看错误信息
```

### 问题 4：权限不足

**解决：**
```bash
# 修改目录权限
chown -R www:www /www/wwwroot/vizi
chmod -R 755 /www/wwwroot/vizi
```

---

## 💡 进阶配置

### 1. 分支部署

支持多分支：

```bash
#!/bin/bash
# 根据分支部署到不同目录
if [ "$1" == "main" ]; then
    cd /www/wwwroot/vizi-prod
elif [ "$1" == "develop" ]; then
    cd /www/wwwroot/vizi-dev
fi

git pull origin $1
npm install
npm run build
```

### 2. 通知功能

部署完成后发送通知：

```bash
#!/bin/bash
# ... 部署脚本 ...

# 发送企业微信通知
curl -X POST \
  "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx" \
  -H 'Content-Type: application/json' \
  -d '{"msgtype": "text", "text": {"content": "Vizi 部署完成"}}'
```

### 3. 回滚机制

保留上次版本：

```bash
#!/bin/bash
# 备份旧版本
mv /www/wwwroot/vizi /www/wwwroot/vizi-backup-$(date +%Y%m%d-%H%M%S)

# 部署新版本
# ...

# 如果失败，自动回滚
if [ $? -ne 0 ]; then
    rm -rf /www/wwwroot/vizi
    mv /www/wwwroot/vizi-backup-* /www/wwwroot/vizi
fi
```

---

## ✅ 检查清单

- [x] 代码已推送到 GitHub/Gitee
- [x] 宝塔安装了 WebHook 插件
- [x] 创建了 WebHook 脚本
- [x] GitHub/Gitee 配置了 Webhook URL
- [x] 服务器目录已初始化
- [x] 测试 push 触发部署
- [x] 网站能正常访问

---

## 📝 总结

| 对比项 | FTP上传 | Rsync | Git+Webhook |
|--------|---------|-------|-------------|
| **操作复杂度** | ⭐⭐ | ⭐⭐⭐ | ⭐ |
| **自动化程度** | 半自动 | 半自动 | **全自动** |
| **版本管理** | ❌ | ❌ | ✅ |
| **回滚能力** | ❌ | ❌ | ✅ |
| **团队协作** | ❌ | ❌ | ✅ |
| **推荐使用** | 测试 | 个人 | **团队** |

**Git + Webhook 是团队协作的最佳选择！**

---

需要我帮你配置 Git 仓库和宝塔 WebHook 吗？
