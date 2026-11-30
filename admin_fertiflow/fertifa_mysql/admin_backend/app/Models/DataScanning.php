<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Tabel "data_scanning" (collection Firestore: data_scanning).
 */
class DataScanning extends Model
{
    protected $table = 'data_scanning';

    protected $primaryKey = 'id_scan';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_scan',
        'id_user',
        'id_sensor',
        'nama_pengguna',
        'hasil_scan',
        'file_path',
        'waktu_scan',
        'tanggal_scan',
        'date',
        'kelembapan_tanah',
        'suhu',
        'kelembapan_udara',
        'is_sehat',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'waktu_scan' => 'datetime',
            'tanggal_scan' => 'date',
            'date' => 'date',
            'kelembapan_tanah' => 'integer',
            'suhu' => 'float',
            'kelembapan_udara' => 'integer',
            'is_sehat' => 'boolean',
            'created_at' => 'datetime',
        ];
    }
}
