<?php

use App\Http\Controllers\BeautyAdvisorController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes for Glad2Glow Beauty Advisor Portal
|--------------------------------------------------------------------------
|
| Di bawah ini adalah rute API yang langsung dihubungi oleh UI React Anda
| menggunakan Fetch API secara asinkron. Laravel secara otomatis menambahkan
| prefix '/api' sehingga rute di bawah ini dapat diakses di http://domain/api/...
|
*/

// 1. Katalog Produk Glad2Glow
Route::get('/products', [BeautyAdvisorController::class, 'getProducts']);
Route::post('/products', [BeautyAdvisorController::class, 'createProduct']); // Admin Upload

// 2. Pamflet Banner Promosi Kecantikan
Route::get('/banners', [BeautyAdvisorController::class, 'getPromos']);
Route::post('/banners', [BeautyAdvisorController::class, 'createPromo']); // Admin Publish

// 3. Autentikasi Pengguna & Admin G2G
Route::post('/auth/register', [BeautyAdvisorController::class, 'registerUser']);
Route::post('/auth/login', [BeautyAdvisorController::class, 'loginUser']);

// 4. Manajemen Log User & Admin (Dashboard Panel Admin)
Route::get('/users', [BeautyAdvisorController::class, 'getUsers']);
Route::get('/admins', [BeautyAdvisorController::class, 'getAdmins']);
Route::post('/admins', [BeautyAdvisorController::class, 'createAdmin']);

// 5. Pembaruan Profil & preferensi diagnostik harian
Route::put('/users/{email}', [BeautyAdvisorController::class, 'updateProfile']);

// 6. Gemini Core AI Endpoints
Route::post('/ai/scan-skin', [BeautyAdvisorController::class, 'scanSkin']);
Route::post('/ai/skincare-routine', [BeautyAdvisorController::class, 'generate14DaysRoutine']);
Route::post('/ai/makeup-recs', [BeautyAdvisorController::class, 'makeupRecs']);
Route::post('/ai/chat', [BeautyAdvisorController::class, 'chatBot']);
