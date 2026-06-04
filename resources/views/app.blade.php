<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Glad2Glow Web App</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <style>
        .theme-pink-light { background-color: #FFF0F2; }
        .theme-pink-brand { background-color: #FFB7C5; }
        .theme-pink-dark { color: #D14D66; }
    </style>
</head>
<body class="theme-pink-light text-gray-800">

    <nav class="theme-pink-brand p-4 shadow-md sticky top-0 z-50 text-white">
        <div class="container mx-auto flex justify-between items-center">
            <a href="{{ route('dashboard') }}" class="text-2xl font-extrabold tracking-wider drop-shadow">Glad2Glow ✨</a>
            
            <div class="flex space-x-6 font-semibold items-center">
                <div class="relative group">
                    <button class="hover:text-pink-100 transition focus:outline-none">✨ Rekomendasi AI</button>
                    <div class="absolute hidden group-hover:block bg-white text-gray-700 shadow-xl rounded-md mt-1 w-56 py-2 border border-pink-100">
                        <a href="{{ route('dashboard') }}#scan-ai" class="block px-4 py-2 hover:bg-pink-50">1. Scan Warna Kulit</a>
                        <a href="{{ route('dashboard') }}#scan-ai" class="block px-4 py-2 hover:bg-pink-50">2. Scan Tipe Kulit</a>
                        <a href="{{ route('dashboard') }}#routine-ai" class="block px-4 py-2 hover:bg-pink-50">3. Rutinitas 14 Hari</a>
                        <a href="{{ route('dashboard') }}#makeup-ai" class="block px-4 py-2 hover:bg-pink-50">4. Rekomendasi Makeup</a>
                    </div>
                </div>

                <a href="{{ route('about') }}" class="hover:text-pink-100 transition">Tentang / About</a>
                <a href="{{ route('contact') }}" class="hover:text-pink-100 transition">Kontak / Contact</a>
                
                @auth
                    @if(Auth::user()->role === 'admin')
                        <a href="{{ route('admin.dashboard') }}" class="bg-red-400 text-white px-3 py-1 rounded">Admin Panel</a>
                    @endif
                    <form action="{{ route('logout') }}" method="POST" class="inline">
                        @csrf
                        <button type="submit" class="bg-white text-pink-500 px-4 py-1.5 rounded-full text-sm font-bold shadow hover:bg-pink-50">Logout</button>
                    </form>
                @else
                    <a href="{{ route('login') }}" class="bg-white text-pink-500 px-5 py-2 rounded-full text-sm font-bold shadow hover:bg-pink-50 transition">Login / Sign Up</a>
                @endauth
            </div>
        </div>
    </nav>

    <main class="py-6">
        @yield('content')
    </main>

    <div class="fixed bottom-6 right-6 z-50">
        <button onclick="$('#chat-box').toggleClass('hidden')" class="theme-pink-brand text-white p-4 rounded-full shadow-2xl font-bold flex items-center space-x-2 border-2 border-white hover:scale-105 transition-all">
            <span>💬 Chat AI</span>
        </button>
        <div id="chat-box" class="hidden fixed bottom-24 right-6 bg-white w-80 h-96 rounded-xl shadow-2xl border border-pink-200 flex flex-col overflow-hidden">
            <div class="theme-pink-brand p-3 text-white font-bold">G2G Skin Assistant</div>
            <div id="chat-logs" class="p-3 flex-1 overflow-y-auto space-y-2 text-sm bg-pink-50"></div>
            <div class="p-2 border-t flex bg-white">
                <input type="text" id="chat-input" placeholder="Tanya skincare..." class="flex-1 border border-pink-300 rounded-l p-1.5 text-sm focus:outline-none">
                <button onclick="sendChat()" class="theme-pink-brand text-white px-3 rounded-r text-sm">Kirim</button>
            </div>
        </div>
    </div>

    <script>
        function sendChat() {
            let msg = $('#chat-input').val();
            if(!msg) return;
            $('#chat-logs').append(`<div class="text-right"><b>Kamu:</b> ${msg}</div>`);
            $('#chat-input').val('');
            $.post("{{ route('ai.chatbot') }}", { _token: "{{ csrf_token() }}", message: msg }, function(data) {
                $('#chat-logs').append(`<div class="text-left text-pink-700"><b>AI:</b> ${data.reply}</div>`);
                var objDiv = document.getElementById("chat-logs");
                objDiv.scrollTop = objDiv.scrollHeight;
            });
        }
    </script>
</body>
</html>