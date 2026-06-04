<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Product;
use App\Models\Promo;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AdminController extends Controller {
    public function index() {
        if (Auth::user()->role !== 'admin') {
            return redirect()->route('dashboard')->with('error', 'Anda bukan admin.');
        }
        return view('admin.dashboard');
    }

    public function addAdmin(Request $request) {
        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'admin'
        ]);
        return back()->with('success', 'Admin baru berhasil ditambahkan!');
    }

    public function addProduct(Request $request) {
        Product::create($request->only('name', 'description', 'image_url', 'shopee_link'));
        return back()->with('success', 'Produk berhasil ditambahkan!');
    }

    public function addPromo(Request $request) {
        Promo::create($request->only('title', 'image_url'));
        return back()->with('success', 'Pamflet Promo berhasil diunggah!');
    }
}