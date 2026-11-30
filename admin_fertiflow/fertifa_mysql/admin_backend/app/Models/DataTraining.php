<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Tabel "data_training" (collection Firestore: data_training).
 * Dokumen khusus "pengaturan_model" menyimpan angka akurasi model.
 */
class DataTraining extends Model
{
    protected $table = 'data_training';

    protected $primaryKey = 'id_training';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_training',
        'id_user',
        'nama',
        'file_path',
        'akurasi',
        'create_at',
        'updated_at',
    ];

    protected function casts(): array
    {
        return [
            'akurasi' => 'float',
            'create_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
