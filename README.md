# 🥗 Bếp Kiên Trì · Моя́ ку́хня (v3.2 — PWA & APK-Ready)

Ứng dụng quản lý thực đơn ít dầu mỡ, giàu đạm, tủ lạnh, lịch tuần, **đi chợ & sổ giá cửa hàng tiện lợi**, **lịch sử hóa đơn chi tiêu theo tuần/tháng**, **đồng bộ GitHub Gist** và luyện từ vựng bếp Nga–Việt chạy **100% offline**.  
Персональное офлайн-приложение для здорового питания, списка покупок с ценами, истории чеков и синхронизации через GitHub Gist.

## 📦 Cấu trúc dự án / Структура проекта
- `index.html` — Toàn bộ ứng dụng (5 tab + Chế độ Vào Bếp Timer/WakeLock + Lịch sử hóa đơn + Đồng bộ GitHub Gist).
- `manifest.json` — Khai báo chuẩn PWA/APK (`standalone`, icon `maskable`).
- `sw.js` — Service Worker `v3.2.0` giúp chạy mượt không cần mạng và tự cập nhật bản mới.
- `icons/` — Bộ biểu tượng PNG (`192x192`, `512x512`, `maskable`).

## 🚀 Cập nhật lên GitHub Pages / Обновление на GitHub Pages
1. Giải nén file `.zip` và thay thế các file (`index.html`, `manifest.json`, `sw.js`, thư mục `icons/`) ở nhánh `main`.
2. Mở app trên tablet khi có mạng 1 lần để Service Worker tự nạp bản `v3.2.0`.
3. Đồng bộ giữa điện thoại và tablet: bấm nút **☁️ JSON / Sync** trên thanh trên cùng → nhập GitHub Personal Access Token (quyền `gist`) → bấm **Lưu & Kiểm tra** và **Đẩy lên Gist / Kéo về máy**.
