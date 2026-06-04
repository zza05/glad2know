<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'full_name',
        'gender',
        'age',
        'skin_type',
        'skin_tone',
        'address',
        'saved_routine',
        'saved_products',
    ];

    protected $casts = [
        'saved_routine' => 'array',
        'saved_products' => 'array',
        'age' => 'integer',
    ];
}
