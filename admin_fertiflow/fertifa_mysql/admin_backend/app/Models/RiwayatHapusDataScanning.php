<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Tabel "riwayat_hapus_data_scanning"
 * (collection Firestore: riwayat_hapus_data_scanning).
 */
class RiwayatHapusDataScanning extends Model
{
    protected $table = 'riwayat_hapus_data_scanning';

    protected $primaryKey = 'id_riwayat_data_scanning';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_riwayat_data_scanning',
        'id_riwayat_data_scaning',
        'id_scan',
        'id_user',
        'nama_pengguna',
        'hasil_scan_terhapus',
        'file_terhapus',
        'waktu_dihapus',
        'data_scan',
    ];

    protected function casts(): array
    {
        return [
            'waktu_dihapus' => 'datetime',
            'data_scan' => 'array',
        ];
    }
}
