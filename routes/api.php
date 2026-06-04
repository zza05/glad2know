<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Models\Product;
use App\Models\Promo;

Route::get('/health', function () {
    return response()->json([
        'status' => true,
        'message' => 'Glad2Know API Running'
    ]);
    
});
Route::get('/products', function () {

    return response()->json([
        'success' => true,
        'data' => Product::all()
    ]);

});

Route::get('/promos', function () {

    return response()->json([
        'success' => true,
        'data' => Promo::all()
    ]);

});
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', [AuthController::class, 'user']);

    Route::post('/logout', [AuthController::class, 'logout']);

});