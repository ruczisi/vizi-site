@echo off
chcp 65001 >nul
cls
echo ========================================
echo   Vizi FTP 自动部署工具 (Windows版本)
echo ========================================
echo.

set FTP_SERVER=121.5.178.115
set FTP_USER=ruczisi
set FTP_PASS=MXFPXG8BMnZX
set LOCAL_FILE=E:\华为家庭存储\report\src-code\deploy.zip
set REMOTE_PATH=/www/wwwroot/vizi/

echo [1/2] 准备上传文件...
echo 服务器: %FTP_SERVER%
echo 文件: deploy.zip
echo.

echo [2/2] 正在上传...
echo.

:: 创建临时 FTP 脚本文件
echo user %FTP_USER% %FTP_PASS% > ftp_temp.txt
echo binary >> ftp_temp.txt
echo cd %REMOTE_PATH% >> ftp_temp.txt
echo put "%LOCAL_FILE%" >> ftp_temp.txt
echo bye >> ftp_temp.txt

:: 执行 FTP 上传
ftp -n -s:ftp_temp.txt %FTP_SERVER%

:: 删除临时文件
del ftp_temp.txt

echo.
echo ========================================
echo 上传完成!
echo.
echo 请登录服务器解压文件:
echo   cd /www/wwwroot/vizi/
echo   unzip deploy.zip
echo   rm deploy.zip
echo ========================================
pause
