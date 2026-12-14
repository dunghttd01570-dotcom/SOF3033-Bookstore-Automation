@echo off
chcp 65001 > nul
title BOOKSTORE - KHỞI ĐỘNG HỆ THỐNG
echo ============================================================
echo   BOOKSTORE – NHÀ SÁCH ONLINE ĐANG KHỞI ĐỘNG...
echo ============================================================
cd /d "%~dp0"
echo Đang mở trình duyệt vào trang web...
timeout /t 2 /nobreak > nul
start http://localhost:3000
start http://localhost:3000/admin
echo.
echo Server đang chạy tại cổng 3000.
echo Vui lòng giữ cửa sổ này mở trong khi sử dụng website!
echo ============================================================
node server.js
pause
