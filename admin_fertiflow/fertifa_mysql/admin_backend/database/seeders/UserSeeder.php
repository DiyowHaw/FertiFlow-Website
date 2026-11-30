<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['user_001', 'Ahmad Fauzi', 'ahmad.f@contoh.com', 'ESP32-A1F3', '2026-10-22'],
            ['user_002', 'Siti Rahmawati', 'siti.r@contoh.com', 'ESP32-B27C', '2026-10-28'],
            ['user_003', 'Budi Santoso', 'budi.s@contoh.com', 'ESP32-C904', '2026-11-05'],
            ['user_004', 'Wayan Putra', 'wayan.p@contoh.com', 'ESP32-D1E8', '2026-11-09'],
            ['user_005', 'Rina Kusuma', 'rina.k@contoh.com', 'ESP32-E55A', '2026-11-13'],
            ['user_006', 'Andi Pratama', 'andi.p@contoh.com', 'ESP32-F0B2', '2026-11-16'],
        ];

        foreach ($users as [$id, $name, $email, $device, $date]) {
            $createdAt = Carbon::parse($date)->setTime(8, 0);

            User::updateOrCreate(
                ['id_user' => $id],
                [
                    'nama' => $name,
                    'email' => $email,
                    'email_lower' => strtolower($email),
                    'password' => 'password123',
                    'device' => $device,
                    'id_sensor' => 'sensor_'.$id,
                    'akses' => true,
                    'bahasa' => 'id',
                    'tema' => 'light',
                    'create_at' => $createdAt,
                    'update_at' => $createdAt,
                ]
            );
        }
    }
}
