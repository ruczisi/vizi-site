#!/bin/bash
# Vizi 自动部署脚本 - 宝塔 WebHook
# 此脚本由宝塔 WebHook 插件调用

echo "========================================"
echo "开始执行自动部署"
echo "时间: $(date)"
echo "========================================"

# 进入项目目录
cd /www/wwwroot/vizi

# 拉取最新代码
echo "[1/4] 拉取最新代码..."
git pull origin master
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

# 部署到网站目录
echo "[4/4] 部署到网站目录..."
# 备份旧版本
if [ -d "/www/wwwroot/vizi-backup" ]; then
    rm -rf /www/wwwroot/vizi-backup
fi
cp -r /www/wwwroot/vizi/dist /www/wwwroot/vizi-backup

# 确保 dist 目录存在
if [ ! -d "dist" ]; then
    echo "✗ dist 目录不存在"
    exit 1
fi

echo "✓ 部署完成"

# 重启 Nginx
echo "重启 Nginx..."
nginx -s reload
echo "✓ Nginx 重启成功"

echo ""
echo "========================================"
echo "✓ 自动部署完成!"
echo "时间: $(date)"
echo "访问: http://121.5.178.115/"
echo "========================================"
