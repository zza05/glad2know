<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\PromoBanner;

class DashboardController extends Controller
{
    public function index()
    {
        $products = Product::latest()->get();
        $banners = PromoBanner::latest()->get();

        return view('dashboard', compact('products', 'banners'));
    }
}
