# MATRIX V4 — Multi-Asset Analyzer

Daftar aset pilihan: EUR/USD, GBP/USD, USD/JPY, AUD/USD, USD/CHF, USD/CAD, NZD/USD, EUR/JPY, GBP/JPY, EUR/GBP, AUD/JPY, USD/SGD, XAU/USD (Gold), XAG/USD (Silver).

Fitur: EMA 9/21, RSI 14, MACD, chart candle, sinyal BUY/SELL/WAIT, auto-refresh 60 detik, jurnal WIN/LOSS, dan ekspor CSV.

## Penting tentang harga
Versi ini menggunakan data referensi Twelve Data. Ini **bukan koneksi langsung ke Stockity dan bukan harga OTC Stockity**. Daftar aset merupakan pilihan aset umum, belum diverifikasi sebagai daftar lengkap aset yang tersedia di akun Stockity. Jangan gunakan sinyal untuk transaksi live sebelum menguji kesesuaian harga dan hasilnya di akun demo.

## Cara menjalankan
1. Install Node.js versi LTS.
2. Ekstrak ZIP.
3. Salin `.env.example` menjadi `.env`.
4. Isi `TWELVE_DATA_API_KEY` dengan API key Twelve Data.
5. Buka terminal di folder Matrix V4, jalankan `npm install` lalu `npm start`.
6. Buka `http://localhost:3000`.

Jangan bagikan API key, password, cookie, atau token. Refresh otomatis dapat menghabiskan kuota API. “Kesesuaian indikator” bukan probabilitas menang.

## Perubahan V5
- Filter konfirmasi minimal 80% dari enam pemeriksaan teknikal.
- Filter ADX menahan sinyal saat tren lemah/sideways.
- Skor konfirmasi hanya ukuran keselarasan indikator, bukan win rate atau probabilitas menang.


## Perbaikan logika sinyal
- Analisis menggunakan candle tertutup terakhir; candle terbaru yang mungkin masih berjalan tidak dipakai untuk arah sinyal.
- BUY/SELL hanya muncul jika empat konfirmasi searah: EMA 9/21, MACD histogram dan perubahannya, RSI 14 (Wilder), serta candle tertutup. Jika tidak lengkap, hasilnya WAIT.
- Persentase konfirmasi adalah jumlah syarat teknikal yang cocok, bukan probabilitas menang.
- Sumber data tetap Twelve Data, bukan feed langsung Stockity/OTC. Karena itu kesamaan sinyal dengan Stockity tidak dijamin. Uji di akun demo.
