<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

/**
 * Tabel "users" (collection Firestore: users).
 */
class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $table = 'users';

    protected $primaryKey = 'id_user';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_user',
        'nama',
        'email',
        'email_lower',
        'password',
        'device',
        'id_sensor',
        'akses',
        'bahasa',
        'tema',
        'alamat',
        'alamat_lahan',
        'latitude',
        'longitude',
        'panjang_lahan',
        'lebar_lahan',
        'luas_lahan',
        'auth_uid',
        'create_at',
        'update_at',
    ];

    protected $hidden = [
        'password',
    ];

    protected function casts(): array
    {
        return [
            'akses' => 'boolean',
            'latitude' => 'float',
            'longitude' => 'float',
            'panjang_lahan' => 'float',
            'lebar_lahan' => 'float',
            'luas_lahan' => 'float',
            'create_at' => 'datetime',
            'update_at' => 'datetime',
        ];
    }
}
