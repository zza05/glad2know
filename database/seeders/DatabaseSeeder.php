<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\PromoBanner;
use App\Models\UserProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Disable foreign keys during seeding to avoid constraint errors
        Schema::disableForeignKeyConstraints();

        // 1. Clear Existing Data
        Product::truncate();
        PromoBanner::truncate();
        UserProfile::truncate();

        Schema::enableForeignKeyConstraints();

        // 2. Seed Glad2Glow Products
        $products = [
            [
                'name' => 'Glad2Glow Blueberry 5% Ceramide Barrier Repair Moisturizer',
                'category' => 'skincare',
                'tag' => 'Moisturizer',
                'price' => 41000,
                'original_price' => 99000,
                'active_ingredients' => ['Ceramide', 'Blueberry Extract'],
                'benefits' => ['Memperbaiki skin barrier rusak', 'Menghidrasi kulit 24 jam', 'Meredakan kemerahan & iritasi'],
                'image' => 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20blueberry%20moisturizer',
                'rating' => 4.9,
                'buy_count' => 1540
            ],
            [
                'name' => 'Glad2Glow Centella Allantoin Soothing Gel Moisturizer',
                'category' => 'skincare',
                'tag' => 'Moisturizer',
                'price' => 39000,
                'original_price' => 89000,
                'active_ingredients' => ['Centella Asiatica', 'Allantoin'],
                'benefits' => ['Menenangkan jerawat meradang', 'Mengontrol sebum/minyak berlebih', 'Tekstur gel super dingin & ringan'],
                'image' => 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20centella%20moisturizer',
                'rating' => 4.8,
                'buy_count' => 2200
            ],
            [
                'name' => 'Glad2Glow Pomegranate 5% Niacinamide Brightening Moisturizer',
                'category' => 'skincare',
                'tag' => 'Moisturizer',
                'price' => 43000,
                'original_price' => 99000,
                'active_ingredients' => ['Niacinamide', 'Pomegranate Extract'],
                'benefits' => ['Mencerahkan kulit kusam', 'Menyamarkan noda hitam bekas jerawat', 'Meratakan warna kulit wajah'],
                'image' => 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20pomegranate%20moisturizer',
                'rating' => 4.8,
                'buy_count' => 980
            ],
            [
                'name' => 'Glad2Glow Jeju Tangerine Vita C Power Brightening Serum',
                'category' => 'skincare',
                'tag' => 'Serum',
                'price' => 55000,
                'original_price' => 119000,
                'active_ingredients' => ['Vitamin C', 'Jeju Tangerine'],
                'benefits' => ['Antioksidan penangkal radikal bebas', 'Mencerahkan dan meningkatkan kolagen', 'Menyamarkan flek hitam'],
                'image' => 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20vitamin%20c%20serum',
                'rating' => 4.7,
                'buy_count' => 1110
            ],
            [
                'name' => 'Glad2Glow Centella Salicylic Acid Power Acne Serum',
                'category' => 'skincare',
                'tag' => 'Serum',
                'price' => 49000,
                'original_price' => 109000,
                'active_ingredients' => ['Salicylic Acid', 'Centella Asiatica'],
                'benefits' => ['Membersihkan pori tersumbat', 'Meredakan komedo & jerawat aktif', 'Mencegah timbulnya bekas jerawat'],
                'image' => 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20acne%20serum',
                'rating' => 4.9,
                'buy_count' => 1450
            ],
            [
                'name' => 'Glad2Glow Peach Retinol Moisturizer',
                'category' => 'skincare',
                'tag' => 'Moisturizer',
                'price' => 48000,
                'original_price' => 109000,
                'active_ingredients' => ['Retinol', 'Peach Extract', 'Ceramide'],
                'benefits' => ['Mempercepat regenerasi sel kulit', 'Menghilangkan kerutan & garis halus', 'Kulit menjadi kenyal & kencang'],
                'image' => 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20peach%20retinol',
                'rating' => 4.6,
                'buy_count' => 890
            ],
            [
                'name' => 'Glad2Glow Ultra Light Sunscreen SPF 50 PA+++',
                'category' => 'skincare',
                'tag' => 'Sunscreen',
                'price' => 39000,
                'original_price' => 89000,
                'active_ingredients' => ['Niacinamide', 'Ceramide'],
                'benefits' => ['Perlindungan tinggi dari UVA/UVB', 'Sama sekali tidak whitecast & lengket', 'Aman untuk kulit berjerawat & sensitif'],
                'image' => 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20sunscreen',
                'rating' => 4.9,
                'buy_count' => 3000
            ],
            [
                'name' => 'Glad2Glow Makeup Cover Cushion SPF 35',
                'category' => 'makeup',
                'tag' => 'Cushion',
                'price' => 79000,
                'original_price' => 159000,
                'active_ingredients' => ['Centella Asiatica', 'Niacinamide'],
                'benefits' => ['Coverage tinggi menyamarkan ketidaksempurnaan', 'Formula tahan lama & semi-matte finish', 'Ringan di wajah dan tidak cakey'],
                'image' => 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20cushion',
                'rating' => 4.8,
                'buy_count' => 1670
            ],
            [
                'name' => 'Glad2Glow Velvet Lip Matte Balm',
                'category' => 'makeup',
                'tag' => 'Lip Balm',
                'price' => 35000,
                'original_price' => 69000,
                'active_ingredients' => ['Vitamin E', 'Jojoba Oil'],
                'benefits' => ['Melembabkan bibir pecah-pecah', 'Warna pink natural merona', 'Melindungi bibir dengan hidrasi maksimal'],
                'image' => 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=600',
                'shopee_url' => 'https://shopee.co.id/search?keyword=glad2glow%20lip%20matte%20balm',
                'rating' => 4.7,
                'buy_count' => 2040
            ]
        ];

        foreach ($products as $p) {
            Product::create($p);
        }

        // 3. Seed Promotional Banners
        $banners = [
            [
                'title' => 'Diskon Akhir Tahun 50% Off',
                'discount' => 'Diskon Hingga 50%',
                'description' => 'Beli paket moisturizer Glad2Glow dapet diskon melimpah! Rawat skin barrier-mu sekarang juga dengan ceramide & blueberry.',
                'image' => 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=1200',
                'link' => 'https://shopee.co.id/search?keyword=glad2glow%20moisturizer'
            ],
            [
                'title' => 'Ramadhan Glowing Set',
                'discount' => 'Free Serum Mini!',
                'description' => 'Setiap pembelian Glad2Glow Peach Retinol atau Pomegranate Moisturizer, dapatkan kesempatan bonus Jeju Tangerine Vitamin C Serum mini gratis!',
                'image' => 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=1200',
                'link' => 'https://shopee.co.id/search?keyword=glad2glow%20serum'
            ]
        ];

        foreach ($banners as $b) {
            PromoBanner::create($b);
        }

        // 4. Seed Default User Profiles
        UserProfile::create([
            'email' => 'user@gmail.com',
            'full_name' => 'Sherly Melinda',
            'gender' => 'Perempuan',
            'age' => 22,
            'skin_type' => 'combination',
            'skin_tone' => 'light',
            'address' => 'Jl. Raya Sudirman No. 45, Jakarta Selatan',
            'saved_routine' => null,
            'saved_products' => ['1', '4', '7'] // Product primary key IDs
        ]);

        UserProfile::create([
            'email' => 'meyrisa2205@gmail.com', // Seeds user fallback so meyrisa is fully registered
            'full_name' => 'Meyrisa Rahmawati',
            'gender' => 'Perempuan',
            'age' => 24,
            'skin_type' => null,
            'skin_tone' => null,
            'address' => 'Surabaya, Jawa Timur',
            'saved_routine' => null,
            'saved_products' => []
        ]);
    }
}
