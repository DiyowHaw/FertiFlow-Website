<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Tabel "kritik_saran" (collection Firestore: kritik_saran).
 */
class Feedback extends Model
{
    protected $table = 'kritik_saran';

    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id',
        'nama',
        'email',
        'subjek',
        'kritik_saran',
        'excerpt',
        'status',
        'tanggapan',
        'pesan_dikirim',
        'dibaca_pada',
        'ditanggapi_pada',
        'update_at',
    ];

    protected function casts(): array
    {
        return [
            'pesan_dikirim' => 'datetime',
            'dibaca_pada' => 'datetime',
            'ditanggapi_pada' => 'datetime',
            'update_at' => 'datetime',
        ];
    }
}
