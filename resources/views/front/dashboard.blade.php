@extends('layouts.app')

@extends('layouts.app')

@section('content')
<div class="container mx-auto px-4">

    <div class="w-full h-64 bg-pink-200 rounded-2xl shadow-inner mb-8 overflow-hidden relative flex items-center justify-center">
        @if($promos->count() > 0)
            <img src="{{ $promos->first()->image_url }}" alt="Promo Banner" class="w-full h-full object-cover">
        @else
            <div class="text-center">
                <h2 class="text-3xl font-black text-white drop-shadow-md">GLAD2GLOW NEW LAUNCH PROMO!</h2>
                <p class="text-white font-medium mt-1">Dapatkan diskon hingga 40% khusus pengguna baru aplikasi.</p>
            </div>
        @endif
    </div>

    <div class="bg-white p-5 rounded-2xl shadow-sm border border-pink-100 mb-8 flex justify-between items-center">
        <div>
            <h2 class="text-lg font-bold text-gray-700">Profil Kulit Saya</h2>
            <p class="text-sm text-gray-500">Data otomatis terupdate setelah Anda melakukan Scan AI</p>
            <div class="flex space-x-4 mt-2">
                <span class="bg-pink-100 text-pink-700 text-xs font-bold px-3 py-1 rounded-full">
                    Skintone: {{ Auth::check() && Auth::user()->skintone ? Auth::user()->skintone : 'Belum Scan' }}
                </span>
                <span class="bg-purple-100 text-purple-700 text-xs font-bold px-3 py-1 rounded-full">
                    Skintype: {{ Auth::check() && Auth::user()->skintype ? Auth::user()->skintype : 'Belum Scan' }}
                </span>
            </div>
        </div>
        @auth
            <span class="text-sm font-semibold text-gray-600">Selamat datang kembali, {{ Auth::user()->name }}!</span>
        @endauth
    </div>

    <section id="scan-ai" class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-pink-100 text-center">
            <h3 class="font-bold text-lg mb-2 text-pink-600">🎨 1. Scan Warna Kulit (Skintone)</h3>
            <p class="text-xs text-gray-500 mb-4">Mendeteksi Fair, Light, Medium, Olive, atau Dark Skin secara instan.</p>
            <form action="{{ route('ai.scanTone') }}" method="POST">
                @csrf
                <button type="submit" class="w-full bg-pink-400 hover:bg-pink-500 text-white font-bold py-2 rounded-xl transition shadow">Mulai Scan Warna</button>
            </form>
            @if(session('tone_result'))
                <div class="mt-4 p-3 bg-green-50 border border-green-200 rounded-xl text-sm font-bold text-green-700">
                    Hasil Deteksi: {{ session('tone_result') }} <br><span class="text-xs text-gray-400 font-normal">(Silakan screenshot layar ini)</span>
                </div>
            @endif
        </div>

        <div class="bg-white p-6 rounded-2xl shadow-sm border border-pink-100 text-center">
            <h3 class="font-bold text-lg mb-2 text-pink-600">🧪 2. Scan Tipe Kulit (Skintype)</h3>
            <p class="text-xs text-gray-500 mb-4">Deteksi kondisi minyak dan kelembapan kulit wajah Anda.</p>
            <form action="{{ route('ai.scanType') }}" method="POST">
                @csrf
                <button type="submit" class="w-full bg-purple-400 hover:bg-purple-500 text-white font-bold py-2 rounded-xl transition shadow">Mulai Scan Kondisi</button>
            </form>
            @if(session('type_result'))
                <div class="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-xl text-sm font-bold text-purple-700">
                    Hasil Deteksi: {{ session('type_result') }} <br><span class="text-xs text-gray-400 font-normal">(Silakan screenshot layar ini)</span>
                </div>
            @endif
        </div>
    </section>

    <section id="routine-ai" class="bg-white p-6 rounded-2xl shadow-sm border border-pink-100 mb-8">
        <h3 class="font-bold text-lg text-pink-700 mb-1">📅 3. Rekomendasi Urutan & Rutinitas 14 Hari</h3>
        <p class="text-xs text-gray-500 mb-4">Masukkan daftar produk kecantikan yang Anda miliki saat ini. AI akan meracik jadwal aman bebas kontraindikasi bahan aktif.</p>
        <form action="{{ route('ai.routine') }}" method="POST">
            @csrf
            <textarea name="owned_products" rows="2" class="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm mb-3" placeholder="Contoh: Glad2Glow Salicylic Acid, Retinol Moisturizer, Sunscreen SPF 50"></textarea>
            <button type="submit" class="bg-gradient-to-r source from-pink-400 to-pink-500 text-white font-bold px-6 py-2 rounded-xl text-sm shadow hover:opacity-90">Formulasikan Rutinitas</button>
        </form>
        @if(session('routine_result'))
            <div class="mt-4 p-4 bg-pink-50 border border-pink-200 rounded-xl text-sm whitespace-pre-line text-gray-700">
                <p class="font-bold mb-2 text-pink-800">📋 Hasil Penjadwalan 14 Hari (Silakan Screenshot):</p>
                {{ session('routine_result') }}
            </div>
        @endif
    </section>

    <section id="makeup-ai" class="bg-white p-6 rounded-2xl shadow-sm border border-pink-100 mb-8">
        <h3 class="font-bold text-lg text-pink-700 mb-1">💄 4. Panduan Aturan Urutan Makeup</h3>
        <p class="text-xs text-gray-500 mb-4">Sebutkan alat/kosmetik yang Anda punya, AI akan memberikan panduan layer urutan pengaplikasian paling flawless.</p>
        <form action="{{ route('ai.makeup') }}" method="POST">
            @csrf
            <input type="text" name="owned_makeup" class="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm mb-3" placeholder="Contoh: Cushion, Loose Powder, Setting Spray, Eyeliner">
            <button type="submit" class="bg-gradient-to-r from-purple-400 to-purple-500 text-white font-bold px-6 py-2 rounded-xl text-sm shadow hover:opacity-90">Buat Layering Guide</button>
        </form>
        @if(session('makeup_result'))
            <div class="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-xl text-sm whitespace-pre-line text-gray-700">
                <p class="font-bold mb-2 text-purple-800">📋 Urutan Penggunaan Makeup (Silakan Screenshot):</p>
                {{ session('makeup_result') }}
            </div>
        @endif
    </section>

    <h3 class="text-xl font-black text-gray-700 mb-4">Etalase Resmi Glad2Glow</h3>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
        @forelse($products as $prod)
            <div class="bg-white p-4 rounded-2xl shadow-sm border border-pink-50 flex flex-col justify-between text-center hover:shadow-md transition">
                <div>
                    <img src="{{ $prod->image_url }}" class="w-full h-36 object-cover rounded-xl mb-3" alt="Produk">
                    <h4 class="font-bold text-sm text-gray-800 mb-1">{{ $prod->name }}</h4>
                    <p class="text-xs text-gray-500 line-clamp-2 px-1 mb-3">{{ $prod->description }}</p>
                </div>
                <a href="{{ route('shopee.redirect', $prod->id) }}" target="_blank" class="w-full bg-[#EE4D2D] text-white py-2 rounded-xl text-xs font-bold tracking-wide hover:bg-orange-600 transition shadow-sm block">
                    Beli di Shopee 🛒
                </a>
            </div>
        @empty
            <div class="col-span-4 text-center py-6 text-gray-400 text-sm">Belum ada katalog produk yang diinput oleh admin.</div>
        @endforelse
    </div>
</div>
@endsection