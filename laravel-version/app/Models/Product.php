<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'category',
        'tag',
        'price',
        'original_price',
        'benefits',
        'active_ingredients',
        'image',
        'shopee_url',
        'rating',
        'buy_count',
    ];

    protected $casts = [
        'benefits' => 'array',
        'active_ingredients' => 'array',
        'price' => 'integer',
        'original_price' => 'integer',
        'rating' => 'float',
        'buy_count' => 'integer'
    ];
}
