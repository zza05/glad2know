<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Auth;

class AIController extends Controller {
    
    // Fungsi jembatan utama ke API AI (Contoh: OpenAI / Anthropic)
    private function hitAI($prompt) {
        // Fallback jika API Key belum dipasang di .env agar aplikasi tidak crash saat dicoba pemula
        if (!env('OPENAI_API_KEY')) {
            return "[Mode Demo] AI merekomendasikan kombinasi hidrasi Glad2Glow Centella dan Ceramide secara teratur.";
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . env('OPENAI_API_KEY'),
            ])->post('https://api.openai.com/v1/chat/completions', [
                'model' => 'gpt-3.5-turbo',
                'messages' => [['role' => 'user', 'content' => $prompt]]
            ]);
            return $response->json('choices.0.message.content');
        } catch (\Exception $e) {
            return "Gagal terhubung ke AI. Silakan coba beberapa saat lagi.";
        }
    }

    public function scanTone() {
        $tones = ['Fair Skin', 'Light Skin', 'Medium Skin', 'Olive Skin', 'Dark Skin'];
        $result = $tones[array_rand($tones)];
        
        if (Auth::check()) {
            $user = Auth::user();
            if ($user instanceof User) {
                $user->skintone = $result;
                $user->save();
            }
        }
        return back()->with('tone_result', $result);
    }

    public function scanType() {
        $types = ['Oily', 'Kering', 'Sensitif', 'Kombinasi', 'Normal'];
        $result = $types[array_rand($types)];
        
        if (Auth::check()) {
            $user = Auth::user();
            if ($user instanceof User) {
                $user->skintype = $result;
                $user->save();
            }
        }
        return back()->with('type_result', $result);
    }

    public function generateRoutine(Request $request) {
        $items = $request->input('owned_products', 'Moisturizer Glad2Glow');
        $prompt = "Buatkan jadwal rutinitas skincare 14 hari menggunakan produk: $items. "
                . "PENTING: Pisahkan penggunaan bahan aktif keras seperti Retinol atau Vitamin C agar tidak tabrakan/tiap hari. "
                . "Buat teks ringkas per hari yang mudah discreenshot.";
        
        $result = $this->hitAI($prompt);
        return back()->with('routine_result', $result);
    }

    public function generateMakeup(Request $request) {
        $items = $request->input('owned_makeup', 'Cushion, Lip Tint');
        $prompt = "Berikan rekomendasi urutan makeup singkat berdasarkan produk ini: $items.";
        
        $result = $this->hitAI($prompt);
        return back()->with('makeup_result', $result);
    }

    public function chat(Request $request) {
        $msg = $request->input('message');
        $prompt = "Kamu adalah Chatbot AI Glad2Glow yang ramah dan ceria. Jawab pertanyaan ini singkat: " . $msg;
        $result = $this->hitAI($prompt);
        return response()->json(['reply' => $result]);
    }
}