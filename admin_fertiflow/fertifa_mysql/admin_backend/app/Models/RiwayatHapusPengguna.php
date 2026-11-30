<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Tabel "riwayat_hapus_pengguna"
 * (collection Firestore: riwayat_hapus_pengguna).
 */
class RiwayatHapusPengguna extends Model
{
    protected $table = 'riwayat_hapus_pengguna';

    protected $primaryKey = 'id_riwayat_pengguna';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_riwayat_pengguna',
        'id_user',
        'nama_terhapus',
        'email_terhapus',
        'device',
        'akses',
        'create_at',
        'waktu_dihapus',
        'sensor_data',
        'scan_data',
        'user_data',
    ];

    protected function casts(): array
    {
        return [
            'akses' => 'boolean',
            'create_at' => 'datetime',
            'waktu_dihapus' => 'datetime',
            'sensor_data' => 'array',
            'scan_data' => 'array',
            'user_data' => 'array',
        ];
    }
}
