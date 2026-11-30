<?php

namespace Database\Seeders;

use App\Models\DataTraining;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class TrainingSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        DataTraining::updateOrCreate(
            ['id_training' => 'pengaturan_model'],
            [
                'akurasi' => 0,
                'updated_at' => $now,
            ]
        );

        DataTraining::updateOrCreate(
            ['id_training' => 'train_001'],
            [
                'id_user' => 'user_001',
                'nama' => 'Dataset Daun Cabai',
                'file_path' => 'training/dataset_01.zip',
                'create_at' => $now,
            ]
        );
    }
}
