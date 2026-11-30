<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        Admin::updateOrCreate(
            ['id' => 'admin_001'],
            [
                'name' => 'Admin FertiFlow 2',
                'email' => 'admin2@fertiflow.id',
                'password' => 'password123',
                'create_at' => $now,
                'update_at' => $now,
            ]
        );
    }
}
