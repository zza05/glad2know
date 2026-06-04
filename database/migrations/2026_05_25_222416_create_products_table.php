<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations for Glad2Glow MVP Database.
     */
    public function up(): void
    {
        // 1. Table Products (Skincare & Makeup Glad2Glow dengan Link Shopee)
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('category', ['skincare', 'makeup']);
            $table->string('tag'); // e.g: Moisturizer, Serum, Cushion, Lip Balm
            $table->integer('price');
            $table->integer('original_price')->nullable();
            $table->text('benefits'); // JSON or Comma-separated list
            $table->text('active_ingredients'); // JSON or Comma-separated list
            $table->string('image')->nullable();
            $table->string('shopee_url'); // Direct Shopee API Affiliate integration link
            $table->float('rating')->default(5.0);
            $table->integer('buy_count')->default(0);
            $table->timestamps();
        });

        // 2. Table Promo Banners / Pamphlets
        Schema::create('promo_banners', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('discount'); // Ex: "Diskon 50% Off"
            $table->text('description');
            $table->string('image')->nullable();
            $table->string('link'); // Target link inside dashboard
            $table->timestamps();
        });

        // 3. Table User Profiles (Menggunakan autentikasi Email)
        Schema::create('user_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('email')->unique();
            $table->string('full_name');
            $table->enum('gender', ['Laki-laki', 'Perempuan']);
            $table->integer('age');
            $table->string('skin_type')->nullable(); // Oily, dry, sensitive, combination, normal
            $table->string('skin_tone')->nullable(); // Fair, light, medium, olive, dark
            $table->text('address')->nullable();
            $table->text('saved_routine')->nullable(); // JSON Stringified 14 Days schedule calendar
            $table->text('saved_products')->nullable(); // JSON Array of product IDs owned by user
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_profiles');
        Schema::dropIfExists('promo_banners');
        Schema::dropIfExists('products');
    }
};
