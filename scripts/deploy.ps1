#!/usr/bin/env pwsh
# Vizi 一键部署脚本
# 使用方式: npm run deploy

$ErrorActionPreference = "Stop"

# 配置
$serverIP = "121.5.178.115"
$serverUser = "root"
$targetPath = "/www/wwwroot/vizi"

Write-Host "🚀 Vizi 一键部署工具" -ForegroundColor Cyan
Write-Host "====================" -ForegroundColor Cyan
Write-Host ""

# 步骤 1: 构建项目
Write-Host "📦 [1/4] 正在构建项目..." -ForegroundColor Yellow
Push-Location $PSScriptRoot\..
if ($?) {
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ 构建失败" -ForegroundColor Red
        exit 1
    }
}
Pop-Location
Write-Host "✅ 构建成功" -ForegroundColor Green
Write-Host ""

# 步骤 2: 打包 dist
Write-Host "📦 [2/4] 正在打包..." -ForegroundColor Yellow
$distPath = "$PSScriptRoot\..\dist"
$zipPath = "$PSScriptRoot\..\deploy.zip"

if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}

Compress-Archive -Path "$distPath\*" -DestinationPath $zipPath -Force
Write-Host "✅ 打包完成: deploy.zip ($([Math]::Round((Get-Item $zipPath).Length/1MB, 2)) MB)" -ForegroundColor Green
Write-Host ""

# 步骤 3: 上传到服务器
Write-Host "📤 [3/4] 准备上传..." -ForegroundColor Yellow
Write-Host ""
Write-Host "请选择上传方式:" -ForegroundColor Cyan
Write-Host "  1. 自动上传 (需要SSH密码)" -ForegroundColor White
Write-Host "  2. 手动上传 (宝塔面板)" -ForegroundColor White
Write-Host ""

$choice = Read-Host "请输入选项 (1 或 2)"

if ($choice -eq "1") {
    # 自动上传方式
    $password = Read-Host "请输入服务器 root 密码" -AsSecureString
    $plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))

    Write-Host ""
    Write-Host "📤 正在上传文件到服务器..." -ForegroundColor Yellow

    # 使用 SCP 上传
    $uploadCommand = @"
echo y | pscp -pw $plainPassword -r "$zipPath" ${serverUser}@${serverIP}:${targetPath}/
"@

    try {
        # 检查是否有 pscp (PuTTY SCP)
        $pscp = Get-Command pscp -ErrorAction SilentlyContinue
        if (-not $pscp) {
            # 尝试使用 OpenSSH scp
            $env:SSH_ASKPASS = "echo $plainPassword"
            scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$zipPath" "${serverUser}@${serverIP}:${targetPath}/deploy.zip"
        } else {
            echo y | pscp -pw $plainPassword "$zipPath" "${serverUser}@${serverIP}:${targetPath}/"
        }

        Write-Host "✅ 上传成功" -ForegroundColor Green

        # 步骤 4: 解压
        Write-Host ""
        Write-Host "📂 [4/4] 正在解压..." -ForegroundColor Yellow
        ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null ${serverUser}@${serverIP} "cd ${targetPath} && unzip -o deploy.zip && rm -f deploy.zip"
        Write-Host "✅ 解压完成" -ForegroundColor Green

    } catch {
        Write-Host "❌ 自动上传失败: $_" -ForegroundColor Red
        Write-Host "请使用手动上传方式" -ForegroundColor Yellow
        exit 1
    }
} else {
    # 手动上传方式
    Write-Host ""
    Write-Host "📋 手动上传步骤:" -ForegroundColor Cyan
    Write-Host "  1. 登录宝塔面板: http://${serverIP}:8888/tencentcloud" -ForegroundColor White
    Write-Host "  2. 左侧菜单 → 文件 → 进入 ${targetPath}" -ForegroundColor White
    Write-Host "  3. 点击「上传」→ 选择文件:" -ForegroundColor White
    Write-Host "     $zipPath" -ForegroundColor Yellow
    Write-Host "  4. 上传完成后，右键点击 deploy.zip → 「解压」" -ForegroundColor White
    Write-Host "  5. 刷新浏览器访问: http://${serverIP}/" -ForegroundColor White
    Write-Host ""
    Write-Host "按回车键打开文件所在目录..." -ForegroundColor Cyan
    Read-Host

    # 打开文件夹
    Start-Process explorer.exe -ArgumentList (Split-Path $zipPath -Parent)
}

# 清理
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force -ErrorAction SilentlyContinue
}

Write-Host ""
Write-Host "✅ 部署完成！" -ForegroundColor Green
Write-Host "🌐 访问地址: http://${serverIP}/" -ForegroundColor Cyan
Write-Host ""
