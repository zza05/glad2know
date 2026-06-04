<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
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
}