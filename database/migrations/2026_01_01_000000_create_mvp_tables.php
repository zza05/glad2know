<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        // Tambahkan field Glad2Know ke tabel users bawaan Laravel
        Schema::table('users', function (Blueprint $table) {

            $table->string('gender')->nullable();
            $table->integer('age')->nullable();

            $table->string('skintype')->nullable(); // Oily, Dry, Sensitive, Combination, Normal
            $table->string('skintone')->nullable(); // Fair, Light, Medium, Olive, Dark

            $table->text('address')->nullable();

            $table->string('role')
                ->default('user');
        });
    }
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {

            $table->dropColumn([
                'gender',
                'age',
                'skintype',
                'skintone',
                'address',
                'role'
            ]);

        });
    }
};