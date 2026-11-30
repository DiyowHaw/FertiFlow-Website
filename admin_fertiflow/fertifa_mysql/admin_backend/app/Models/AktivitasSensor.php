<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Tabel "aktivitas_sensor" (collection Firestore: aktivitas_sensor).
 */
class AktivitasSensor extends Model
{
    protected $table = 'aktivitas_sensor';

    protected $primaryKey = 'id_sensor';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_sensor',
        'id_user',
        'nama_pengguna',
        'device',
        'sensor_tanah',
        'sensor_suhu',
        'sensor_udara',
        'level_tandon',
        'nilai_tanah',
        'nilai_suhu',
        'nilai_udara',
        'nilai_tandon',
        'status',
        'alert_count',
        'water_7d',
        'updated_label',
        'history_24h',
        'history_7d',
        'create_at',
        'update_at',
    ];

    protected function casts(): array
    {
        return [
            'nilai_tanah' => 'integer',
            'nilai_suhu' => 'float',
            'nilai_udara' => 'integer',
            'nilai_tandon' => 'integer',
            'alert_count' => 'integer',
            'water_7d' => 'float',
            'history_24h' => 'array',
            'history_7d' => 'array',
            'create_at' => 'datetime',
            'update_at' => 'datetime',
        ];
    }
}
