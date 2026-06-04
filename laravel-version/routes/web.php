<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Routing ini melayani tampilan frontend berbasis Single Page Application (SPA).
| Semua rute web (kecuali API) dialihkan ke view 'app.blade.php' berbasis Blade
| sebagai wadah pemuatan bundel skrip React utama (HTML Bootstrap).
|
*/

Route::get('/{any?}', function () {
    return view('app');
})->where('any', '.*');
