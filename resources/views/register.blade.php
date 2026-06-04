<!DOCTYPE html>
<html lang="id">
<head>
    <title>Daftar Akun - Glad2Glow</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-pink-50 py-10 flex items-center justify-center">
    <div class="bg-white p-8 rounded-2xl shadow-lg border border-pink-100 w-full max-w-md">
        <h2 class="text-2xl font-black text-center text-pink-500 mb-6">Registrasi Pengguna</h2>
        <form action="{{ route('register') }}" method="POST" class="space-y-3 text-sm">
            @csrf
            <div>
                <label class="block text-xs font-bold text-gray-600 mb-1">Nama Lengkap *</label>
                <input type="text" name="name" class="w-full p-2 border rounded-lg focus:outline-none" required>
            </div>
            <div>
                <label class="block text-xs font-bold text-gray-600 mb-1">Email Aktif *</label>
                <input type="email" name="email" class="w-full p-2 border rounded-lg focus:outline-none" required>
            </div>
            <div>
                <label class="block text-xs font-bold text-gray-600 mb-1">Password *</label>
                <input type="password" name="password" class="w-full p-2 border rounded-lg focus:outline-none" required>
            </div>
            <div class="grid grid-cols-2 gap-2">
                <div>
                    <label class="block text-xs font-bold text-gray-600 mb-1">Jenis Kelamin</label>
                    <select name="gender" class="w-full p-2 border rounded-lg bg-white">
                        <option value="Wanita">Wanita</option>
                        <option value="Pria">Pria</option>
                    </select>
                </div>
                <div>
                    <label class="block text-xs font-bold text-gray-600 mb-1">Umur (Tahun)</label>
                    <input type="number" name="age" class="w-full p-2 border rounded-lg">
                </div>
            </div>
            <p class="text-[10px] text-purple-600 font-semibold">* Skintype & Skintone bisa dikosongkan dahulu untuk menggunakan scan AI di dashboard nanti.</p>
            <div>
                <label class="block text-xs font-bold text-gray-600 mb-1">Alamat Rumah</label>
                <textarea name="address" rows="2" class="w-full p-2 border rounded-lg"></textarea>
            </div>
            <button type="submit" class="w-full bg-pink-400 text-white font-bold py-2 rounded-lg mt-2 hover:bg-pink-500">Buat Akun Baru</button>
        </form>
    </div>
</body>
</html>