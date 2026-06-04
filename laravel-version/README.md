# 🌸 Panduan Integrasi Framework Laravel 11 - Glad2Glow Beauty Advisor

Selamat! Direktori `/laravel-version/` ini memuat seluruh kode representatif murni (Models, Database Migrations, Controller, dan API Routes) berbasis **Laravel 11 PHP** agar Anda dapat memindahkan fungsi asisten kecantikan cerdas (AI Skin Scan dengan Gemini, Formulasi 14 Hari Rutinitas, Katalog Produk Cerdas, dan Chatbot Konsultan) ke dalam server lokal Anda menggunakan database relasional sesungguhnya (SQLite, MySQL, atau PostgreSQL)!

---

## 📂 Struktur Berkas Laravel yang Disediakan
1. **`database/migrations/2026_05_25_000001_create_beauty_tables.php`**  
   Skema tabel database relasional (`products`, `promo_banners`, dan `user_profiles`) lengkap dengan kolom kecocokan kulit, link afiliasi Shopee, rating, dan riwayat rutinitas.
2. **`app/Models/Product.php`**, **`app/Models/PromoBanner.php`**, **`app/Models/UserProfile.php`**  
   Model Eloquent lengkap dengan casting array otomatis untuk kolom terenkripsi/JSON (seperti daftar bahan aktif, manfaat, dan array kalender rutinitas).
3. **`app/Http/Controllers/BeautyAdvisorController.php`**  
   Pengontrol utama yang mengatur aliran logika bisnis, otentikasi diagnostik, integrasi pemindaian kamera pemindai wajah (menggunakan Base64 inline-data), koordinasi formulasi jadwal produk harian 14 hari, dan obrolan asisten terintegrasi **Google Gemini API**.
4. **`routes/api.php`**  
   Definisi API Endpoint lengkap yang siap dihubungi secara asinkron (AJAX/Fetch) oleh UI web Anda.

---

## 🚀 Langkah Instalasi & Pengoperasian Lokal

### Langkah 1: Pindahkan Berkas ke Project Laravel Anda
Copy file dari subfolder ini ke struktur direktori proyek riil Laravel Anda yang bersesuaian:
- Salin isi model ke `app/Models/`
- Salin controller ke `app/Http/Controllers/`
- Salin skema migrasi ke `database/migrations/`
- Tambahkan pendefinisian rute ke dalam `routes/api.php` Anda.

### Langkah 2: Atur Token API Kunci Anda
Buka berkas `.env` di server Laravel Anda, dan tambahkan API Key dari Google AI Studio:
```env
GEMINI_API_KEY=AIzaSy...Masukkan_API_Key_Anda_Disini
```

### Langkah 3: Jalankan Migrasi Database
Buka terminal di direktori utama Laravel Anda, lalu eksekusi pembuatan tabel:
```bash
php artisan migrate
```

### Langkah 4: Tambahkan Data Awal Produk Glad2Glow
Anda dapat membuat berkas Seeder (`database/seeders/ProductSeeder.php`) untuk memasukkan katalog produk Glad2Glow, contoh data:
```php
<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        Product::create([
            'name' => 'Glad2Glow Blueberry 5% Ceramide Moisturizer',
            'category' => 'skincare',
            'tag' => 'Moisturizer',
            'price' => 39000,
            'original_price' => 69000,
            'benefits' => ['Menjaga skin barrier', 'Meredakan kemerahan', 'Melembabkan kulit'],
            'active_ingredients' => ['Blueberry Extract', 'Ceramide', 'Centella Asiatica'],
            'shopee_url' => 'https://shopee.co.id/Glad2Glow-Blueberry-5-Ceramide-Moisturizer-i.12345',
            'rating' => 4.9,
            'buy_count' => 12503
        ]);
        
        // Dan seterusnya untuk varian produk lainnya...
    }
}
```

Jalankan perintah pengisian data:
```bash
php artisan db:seed --class=ProductSeeder
```

### Langkah 5: Luncurkan Server Anda
Jalankan server pengembangan Laravel:
```bash
php artisan serve
```
Dan API Cerdas Anda kini siap dikonsumsi di `http://127.0.0.1:8000/api/beauty/products`!

---

### 📦 Cara Mendownload Code Project sebagai ZIP:
Jangan lupa, Anda bisa mendapatkan file zip lengkap yang mengemas seluruh frontend React interaktif yang canggih ini DAN folder Laravel back-end di atas dengan mengklik menu **"Export to ZIP"** di bawah tab **Settings (ikon ⚙️) pojok kiri bawah atau kanan atas** pada platform AI Studio Anda!
