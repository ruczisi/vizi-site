#!/usr/bin/env pwsh
# Vizi 增量部署脚本 - 基于 rsync
# 只传输变更的文件，大幅提升部署速度
# 使用方法: npm run deploy:rsync

$ErrorActionPreference = "Stop"

# ============================================
# 配置信息
# ============================================
$serverIP = "121.5.178.115"
$serverUser = "root"
$serverPassword = ""  # 首次运行会提示输入
$localDist = "$PSScriptRoot\..\dist"
$remotePath = "/www/wwwroot/vizi"

# 颜色输出
function Write-Info($msg) { Write-Host $msg -ForegroundColor Cyan }
function Write-Success($msg) { Write-Host "✓ $msg" -ForegroundColor Green }
function Write-Error($msg) { Write-Host "✗ $msg" -ForegroundColor Red }
function Write-Step($step, $total, $msg) { Write-Host "[$step/$total] $msg" -ForegroundColor Yellow }

# ============================================
# 步骤 1: 构建项目
# ============================================
function Step-Build {
    Write-Step 1 3 "正在构建项目..."
    $projectRoot = Split-Path $PSScriptRoot -Parent
    Set-Location $projectRoot

    # 清理旧的 dist
    if (Test-Path "dist") {
        Remove-Item -Recurse -Force "dist"
    }

    # 运行构建
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Error "构建失败"
        exit 1
    }

    Write-Success "构建完成"
}

# ============================================
# 步骤 2: 使用 rsync 增量同步
# ============================================
function Step-Rsync {
    Write-Step 2 3 "正在使用 rsync 增量同步到服务器..."
    Write-Info "服务器: $serverIP"
    Write-Info "本地: $localDist"
    Write-Info "远程: $remotePath"

    # 检查 rsync 是否安装
    $rsync = Get-Command rsync -ErrorAction SilentlyContinue
    if (-not $rsync) {
        Write-Error "未找到 rsync，请先安装"
        Write-Info "安装方法:"
        Write-Host "  Windows: https://www.itefix.net/cwrsync" -ForegroundColor White
        Write-Host "  Mac: brew install rsync" -ForegroundColor White
        Write-Host "  Linux: sudo apt-get install rsync" -ForegroundColor White
        exit 1
    }

    # 构建 rsync 命令
    # -a: 归档模式（递归 + 保持属性）
    # -v: 详细输出
    # -z: 压缩传输
    # --delete: 删除远程多余文件
    # --progress: 显示进度
    $rsyncCmd = "rsync -avz --delete --progress `"$localDist/`" `"$serverUser@$serverIP`:$remotePath/`""

    Write-Info "执行命令: $rsyncCmd"

    # 执行 rsync
    Invoke-Expression $rsyncCmd

    if ($LASTEXITCODE -eq 0) {
        Write-Success "增量同步完成"
    } else {
        Write-Error "rsync 同步失败"
        exit 1
    }
}

# ============================================
# 步骤 3: 重启 Nginx
# ============================================
function Step-RestartNginx {
    Write-Step 3 3 "正在重启 Nginx..."

    # 使用 SSH 重启 Nginx
    $sshCmd = "ssh $serverUser@$serverIP 'nginx -t && nginx -s reload'"
    Invoke-Expression $sshCmd

    if ($LASTEXITCODE -eq 0) {
        Write-Success "Nginx 重启成功"
    } else {
        Write-Error "Nginx 重启失败"
    }
}

# ============================================
# 主流程
# ============================================
function Main {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  Vizi 增量部署工具 (rsync)" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "特点:" -ForegroundColor Yellow
    Write-Host "  • 只传输变更的文件" -ForegroundColor White
    Write-Host "  • 智能删除远程多余文件" -ForegroundColor White
    Write-Host "  • 保持文件权限和属性" -ForegroundColor White
    Write-Host ""

    $projectRoot = Split-Path $PSScriptRoot -Parent
    if (-not (Test-Path "$projectRoot\package.json")) {
        Write-Error "未找到 package.json，请在项目根目录运行"
        exit 1
    }

    # 询问密码
    if ([string]::IsNullOrEmpty($serverPassword)) {
        $password = Read-Host "请输入服务器 $serverUser@$serverIP 的 SSH 密码" -AsSecureString
        # 这里只是演示，实际使用 SSH Key 认证更安全
    }

    $startTime = Get-Date

    try {
        Step-Build
        Step-Rsync
        Step-RestartNginx

        $duration = (Get-Date) - $startTime
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Success "增量部署成功!"
        Write-Info "耗时: $($duration.TotalSeconds) 秒"
        Write-Info "访问地址: http://$serverIP/"
        Write-Host "========================================" -ForegroundColor Green

    } catch {
        Write-Error "部署失败: $_"
        exit 1
    }
}

# 运行主流程
Main
