<!DOCTYPE html>
<html lang="id">
<head>
    <title>Login - Glad2Glow</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-pink-50 h-screen flex items-center justify-center">
    <div class="bg-white p-8 rounded-2xl shadow-lg border border-pink-100 w-full max-w-md">
        <h2 class="text-2xl font-black text-center text-pink-500 mb-6">Masuk Akun</h2>
        <form action="{{ route('login') }}" method="POST" class="space-y-4">
            @csrf
            <div>
                <label class="block text-xs font-bold text-gray-600 uppercase mb-1">Email Pengguna</label>
                <input type="email" name="email" class="w-full p-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300" required>
            </div>
            <div>
                <label class="block text-xs font-bold text-gray-600 uppercase mb-1">Kata Sandi</label>
                <input type="password" name="password" class="w-full p-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300" required>
            </div>
            <button type="submit" class="w-full bg-pink-400 text-white font-bold py-2 rounded-xl text-sm shadow hover:bg-pink-500">Sign In</button>
        </form>
        <p class="text-xs text-center text-gray-400 mt-4">Belum punya akun? <a href="{{ route('register') }}" class="text-pink-500 font-bold">Daftar Sekarang</a></p>
    </div>
</body>
</html>