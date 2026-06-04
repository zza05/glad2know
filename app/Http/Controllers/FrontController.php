<?php
namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Promo;
use Illuminate\Http\Request;

class FrontController extends Controller {
    public function index() {
        $promos = Promo::latest()->get();
        $products = Product::all();
        return view('front.dashboard', compact('promos', 'products'));
    }

    public function about() { return view('front.about'); }
    public function contact() { return view('front.contact'); }

    // API Shopee Integration Mockup (Direct Redirect Utility)
    public function shopeeRedirect($id) {
        $product = Product::findOrFail($id);
        
        // Di sini letak integrasi API Shopee. Untuk MVP, kita langsung lempar ke affiliate/product link.
        // Jika menggunakan SDK Shopee resmi: $shopeeUrl = ShopeeAPI::generateAffiliateLink($product->shopee_link);
        return redirect()->away($product->shopee_link);
    }
}