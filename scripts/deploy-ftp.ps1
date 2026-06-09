#!/usr/bin/env pwsh
# Vizi FTP 自动部署脚本
# 一键完成：构建 → 打包 → FTP上传 → 解压
# 使用方法: npm run deploy:ftp

$ErrorActionPreference = "Stop"

# ============================================
# FTP 配置
# ============================================
$ftpServer = "121.5.178.115"
$ftpPort = 21
$ftpUser = "ruczisi"
$ftpPass = "MXFPXG8BMnZX"
$remotePath = "/www/wwwroot/vizi"

# 本地路径
$projectRoot = Split-Path $PSScriptRoot -Parent
$localZip = "$projectRoot\deploy.zip"
$remoteZip = "$remotePath/deploy.zip"

# 颜色输出
function Write-Info($msg) { Write-Host $msg -ForegroundColor Cyan }
function Write-Success($msg) { Write-Host "✓ $msg" -ForegroundColor Green }
function Write-Error($msg) { Write-Host "✗ $msg" -ForegroundColor Red }
function Write-Step($step, $total, $msg) { Write-Host "[$step/$total] $msg" -ForegroundColor Yellow }

# ============================================
# 步骤 1: 构建项目
# ============================================
function Step-Build {
    Write-Step 1 4 "正在构建项目..."
    Set-Location $projectRoot

    # 清理旧的 dist
    if (Test-Path "dist") {
        Remove-Item -Recurse -Force "dist"
    }

    # 运行构建
    $output = npm run build 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Error "构建失败"
        Write-Host $output
        exit 1
    }

    Write-Success "构建完成"
}

# ============================================
# 步骤 2: 打包文件
# ============================================
function Step-Package {
    Write-Step 2 4 "正在打包..."

    # 删除旧的 zip
    if (Test-Path $localZip) {
        Remove-Item $localZip -Force
    }

    # 打包 dist
    Compress-Archive -Path "$projectRoot\dist\*" -DestinationPath $localZip -Force

    $size = (Get-Item $localZip).Length / 1MB
    Write-Success "打包完成: deploy.zip ($([Math]::Round($size, 2)) MB)"
}

# ============================================
# 步骤 3: FTP 上传
# ============================================
function Step-Upload {
    Write-Step 3 4 "正在通过 FTP 上传..."
    Write-Info "服务器: ${ftpServer}:$ftpPort"
    Write-Info "上传文件: deploy.zip"

    try {
        # 创建 FTP WebRequest
        $uri = "ftp://${ftpServer}:$ftpPort${remotePath}/deploy.zip"
        $ftpRequest = [System.Net.FtpWebRequest]::Create($uri)
        $ftpRequest.Method = [System.Net.WebRequestMethods+Ftp]::UploadFile
        $ftpRequest.Credentials = New-Object System.Net.NetworkCredential($ftpUser, $ftpPass)
        $ftpRequest.UseBinary = $true
        $ftpRequest.UsePassive = $true

        # 读取本地文件
        $fileContent = [System.IO.File]::ReadAllBytes($localZip)

        # 上传
        $ftpStream = $ftpRequest.GetRequestStream()
        $ftpStream.Write($fileContent, 0, $fileContent.Length)
        $ftpStream.Close()
        $ftpStream.Dispose()

        Write-Success "FTP 上传完成"
    } catch {
        Write-Error "FTP 上传失败: $_"
        exit 1
    }
}

# ============================================
# 步骤 4: 远程解压（通过宝塔 API）
# ============================================
function Step-Extract {
    Write-Step 4 4 "请在服务器上执行以下命令解压文件:"
    Write-Host ""
    Write-Info "SSH 登录服务器执行:"
    Write-Host "  ssh root@${ftpServer}"
    Write-Host ""
    Write-Info "然后执行:"
    Write-Host "  cd $remotePath"
    Write-Host "  rm -rf *"
    Write-Host "  unzip deploy.zip"
    Write-Host "  rm deploy.zip"
    Write-Host ""
    Write-Success "或者使用宝塔面板解压:"
    Write-Host "  1. 登录宝塔面板 http://$ftpServer:8888"
    Write-Host "  2. 文件 → 进入 $remotePath"
    Write-Host "  3. 删除旧文件"
    Write-Host "  4. 解压 deploy.zip"
}

# ============================================
# 主流程
# ============================================
function Main {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  Vizi FTP 自动部署工具" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""

    $startTime = Get-Date

    try {
        Step-Build
        Step-Package
        Step-Upload
        Step-Extract

        $duration = (Get-Date) - $startTime
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Success "文件上传成功!"
        Write-Info "耗时: $($duration.TotalSeconds) 秒"
        Write-Info "请在服务器上解压文件完成部署"
        Write-Host "========================================" -ForegroundColor Green

    } catch {
        Write-Error "部署失败: $_"
        exit 1
    }
}

# 运行主流程
Main
