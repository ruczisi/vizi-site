#!/usr/bin/env pwsh
# Vizi 自动部署脚本
# 一键完成：构建 → 打包 → 上传 → 解压 → 清理
# 使用方法: npm run deploy

$ErrorActionPreference = "Stop"

# ============================================
# 配置信息
# ============================================
$serverIP = "121.5.178.115"
$serverUser = "root"
$serverPassword = "你的服务器密码"  # 请在首次运行时修改
$targetPath = "/www/wwwroot/vizi"
$backupPath = "/www/backup/vizi-$(Get-Date -Format 'yyyyMMdd-HHmmss')"

# 颜色输出
$colors = @{
    Cyan = "`e[36m"
    Green = "`e[32m"
    Yellow = "`e[33m"
    Red = "`e[31m"
    Reset = "`e[0m"
}

function Write-Color($text, $color) {
    Write-Host "$($colors[$color])$text$($colors.Reset)"
}

# ============================================
# 步骤 1: 构建项目
# ============================================
function Build-Project {
    Write-Color "
📦 [1/5] 正在构建项目..." "Cyan"

    $projectRoot = Split-Path $PSScriptRoot -Parent
    Set-Location $projectRoot

    # 清理旧的 dist
    if (Test-Path "dist") {
        Remove-Item -Recurse -Force "dist"
        Write-Color "   ✓ 清理旧的构建文件" "Green"
    }

    # 运行构建
    $output = npm run build 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Color "   ✗ 构建失败!" "Red"
        Write-Host $output
        exit 1
    }

    Write-Color "   ✓ 构建成功" "Green"
}

# ============================================
# 步骤 2: 打包文件
# ============================================
function Package-Files {
    Write-Color "
📦 [2/5] 正在打包..." "Cyan"

    $projectRoot = Split-Path $PSScriptRoot -Parent
    $zipPath = "$projectRoot\deploy-temp.zip"

    # 删除旧的 zip
    if (Test-Path $zipPath) {
        Remove-Item $zipPath -Force
    }

    # 打包 dist 目录
    Compress-Archive -Path "$projectRoot\dist\*" -DestinationPath $zipPath -Force

    $size = (Get-Item $zipPath).Length / 1MB
    Write-Color "   ✓ 打包完成: deploy-temp.zip ($([Math]::Round($size, 2)) MB)" "Green"

    return $zipPath
}

# ============================================
# 步骤 3: 上传到服务器
# ============================================
function Upload-ToServer($zipPath) {
    Write-Color "
📤 [3/5] 正在上传到服务器..." "Cyan"
    Write-Color "   服务器: $serverIP" "Yellow"
    Write-Color "   目标目录: $targetPath" "Yellow"

    # 检查是否安装了 Posh-SSH
    $sshModule = Get-Module -ListAvailable | Where-Object { $_.Name -eq "Posh-SSH" }
    if (-not $sshModule) {
        Write-Color "   正在安装 Posh-SSH 模块..." "Yellow"
        Install-Module -Name Posh-SSH -Force -Scope CurrentUser
    }
    Import-Module Posh-SSH

    # 创建 SSH 会话
    Write-Color "   正在连接服务器..." "Yellow"
    $securePassword = ConvertTo-SecureString $serverPassword -AsPlainText -Force
    $credential = New-Object System.Management.Automation.PSCredential($serverUser, $securePassword)

    try {
        $session = New-SSHSession -ComputerName $serverIP -Credential $credential -AcceptKey
        Write-Color "   ✓ SSH 连接成功" "Green"
    } catch {
        Write-Color "   ✗ SSH 连接失败: $_" "Red"
        exit 1
    }

    # 备份旧版本
    Write-Color "   正在备份旧版本..." "Yellow"
    Invoke-SSHCommand -SessionId $session.SessionId -Command "
        if [ -d '$targetPath' ]; then
            mkdir -p $(Split-Path $backupPath -Parent)
            cp -r '$targetPath' '$backupPath'
            echo 'Backup completed'
        fi
    " | Out-Null

    # 使用 SCP 上传文件
    Write-Color "   正在上传文件..." "Yellow"
    Set-SCPFile -ComputerName $serverIP -Credential $credential -LocalFile $zipPath -RemotePath "/tmp/deploy-temp.zip" -AcceptKey

    # 关闭 SSH 会话
    Remove-SSHSession -SessionId $session.SessionId

    Write-Color "   ✓ 上传完成" "Green"
}

# ============================================
# 步骤 4: 解压并部署
# ============================================
function Deploy-OnServer {
    Write-Color "
📂 [4/5] 正在服务器上解压..." "Cyan"

    $securePassword = ConvertTo-SecureString $serverPassword -AsPlainText -Force
    $credential = New-Object System.Management.Automation.PSCredential($serverUser, $securePassword)

    $session = New-SSHSession -ComputerName $serverIP -Credential $credential -AcceptKey

    # 执行部署命令
    $commands = @"
cd /tmp
echo "[1/3] Cleaning old files..."
rm -rf $targetPath/*
mkdir -p $targetPath
echo "[2/3] Extracting new files..."
unzip -q -o deploy-temp.zip -d $targetPath
echo "[3/3] Setting permissions..."
chown -R www:www $targetPath
chmod -R 755 $targetPath
echo "[4/4] Cleaning up..."
rm -f deploy-temp.zip
echo "Deployment completed!"
"@

    Write-Color "   正在执行部署命令..." "Yellow"
    $result = Invoke-SSHCommand -SessionId $session.SessionId -Command $commands
    Write-Host $result.Output

    Remove-SSHSession -SessionId $session.SessionId

    Write-Color "   ✓ 部署完成" "Green"
}

# ============================================
# 步骤 5: 重启 Nginx
# ============================================
function Restart-Nginx {
    Write-Color "
🔄 [5/5] 正在重启 Nginx..." "Cyan"

    $securePassword = ConvertTo-SecureString $serverPassword -AsPlainText -Force
    $credential = New-Object System.Management.Automation.PSCredential($serverUser, $securePassword)

    $session = New-SSHSession -ComputerName $serverIP -Credential $credential -AcceptKey

    # 测试配置并重载
    $result = Invoke-SSHCommand -SessionId $session.SessionId -Command "nginx -t && nginx -s reload"

    Remove-SSHSession -SessionId $session.SessionId

    if ($result.Output -match "successful") {
        Write-Color "   ✓ Nginx 重启成功" "Green"
    } else {
        Write-Color "   ⚠ Nginx 重启可能有问题，请手动检查" "Yellow"
    }
}

# ============================================
# 主流程
# ============================================
function Main {
    Write-Color "
========================================" "Cyan"
Write-Color "  Vizi 自动部署工具" "Cyan"
Write-Color "========================================" "Cyan"
    Write-Host ""

    # 检查是否在正确的目录
    $projectRoot = Split-Path $PSScriptRoot -Parent
    if (-not (Test-Path "$projectRoot\package.json")) {
        Write-Color "✗ 错误: 未找到 package.json，请在项目根目录运行此脚本" "Red"
        exit 1
    }

    # 询问密码（如果是默认密码）
    if ($serverPassword -eq "你的服务器密码") {
        $password = Read-Host "请输入服务器 root 密码" -AsSecureString
        $serverPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto(
            [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
        )
    }

    $startTime = Get-Date

    try {
        # 执行各步骤
        Build-Project
        $zipPath = Package-Files
        Upload-ToServer $zipPath
        Deploy-OnServer
        Restart-Nginx

        # 清理临时文件
        if (Test-Path $zipPath) {
            Remove-Item $zipPath -Force
        }

        $duration = (Get-Date) - $startTime
        Write-Color "
✅ 部署成功!" "Green"
        Write-Color "   耗时: $($duration.TotalSeconds) 秒" "Cyan"
        Write-Color "   访问地址: http://$serverIP/" "Cyan"
        Write-Host ""

    } catch {
        Write-Color "
❌ 部署失败: $_" "Red"
        exit 1
    }
}

# 运行主流程
Main
