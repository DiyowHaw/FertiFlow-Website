<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Pembuat data contoh yang sama dengan lib/sample-data.js pada backend
 * Firebase, supaya isi tabel MySQL identik dengan dokumen Firestore.
 */
class FirestoreData
{
    public const MONTHS = [
        1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr', 5 => 'Mei', 6 => 'Jun',
        7 => 'Jul', 8 => 'Agu', 9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
    ];

    /**
     * @var array<string, array<string, mixed>>
     */
    public const SENSOR_PROFILES = [
        'Ahmad Fauzi' => [
            'device' => 'ESP32-A1F3', 'status' => 'Terhubung', 'moisture' => 53,
            'temp' => 22.0, 'humidity' => 64, 'tandon' => 54, 'water7d' => 42.5,
            'alertCount' => 1, 'updated' => '2 mnt lalu',
        ],
        'Siti Rahmawati' => [
            'device' => 'ESP32-B27C', 'status' => 'Terhubung', 'moisture' => 63,
            'temp' => 22.9, 'humidity' => 59, 'tandon' => 32, 'water7d' => 54.2,
            'alertCount' => 1, 'updated' => '2 mnt lalu',
        ],
        'Budi Santoso' => [
            'device' => 'ESP32-C904', 'status' => 'Tanah kering', 'moisture' => 12,
            'temp' => 31.6, 'humidity' => 66, 'tandon' => 56, 'water7d' => 31.8,
            'alertCount' => 6, 'updated' => '1 mnt lalu',
        ],
        'Wayan Putra' => [
            'device' => 'ESP32-D1E8', 'status' => 'Terhubung', 'moisture' => 59,
            'temp' => 32.5, 'humidity' => 60, 'tandon' => 73, 'water7d' => 48.0,
            'alertCount' => 1, 'updated' => '1 mnt lalu',
        ],
        'Rina Kusuma' => [
            'device' => 'ESP32-E55A', 'status' => 'Terhubung', 'moisture' => 71,
            'temp' => 31.7, 'humidity' => 65, 'tandon' => 50, 'water7d' => 51.4,
            'alertCount' => 1, 'updated' => '1 mnt lalu',
        ],
        'Andi Pratama' => [
            'device' => 'ESP32-F0B2', 'status' => 'Terhubung', 'moisture' => 69,
            'temp' => 32.0, 'humidity' => 62, 'tandon' => 74, 'water7d' => 46.7,
            'alertCount' => 1, 'updated' => '2 mnt lalu',
        ],
    ];

    public const SCAN_CONDITIONS = [
        'Sehat',
        'Bercak Daun',
        'Sehat',
        'Kutu Kebul',
        'Sehat',
        'Keriting Daun',
        'Sehat',
        'Virus Kuning',
        'Sehat',
    ];

    public static function initials(?string $name): string
    {
        $parts = preg_split('/\s+/', trim((string) $name)) ?: [];

        return strtoupper(implode('', array_map(
            fn (string $part) => mb_substr($part, 0, 1),
            array_slice(array_values(array_filter($parts)), 0, 2)
        )));
    }

    public static function formatJoined(?Carbon $date): string
    {
        if (! $date) {
            return '-';
        }

        return $date->day.' '.self::MONTHS[$date->month].' '.$date->year;
    }

    public static function formatDate(?Carbon $date): string
    {
        if (! $date) {
            return '-';
        }

        return $date->day.' '.self::MONTHS[$date->month].' '.$date->year;
    }

    /**
     * @return array<string, mixed>
     */
    public static function profileForUser(User $user, int $index = 0): array
    {
        $known = self::SENSOR_PROFILES[$user->nama] ?? null;
        if ($known) {
            return $known;
        }

        return [
            'device' => $user->device,
            'status' => $user->akses ? 'Terhubung' : 'Nonaktif',
            'moisture' => 40 + (($index * 7) % 35),
            'temp' => 27 + ($index % 5),
            'humidity' => 60 + (($index * 3) % 15),
            'tandon' => 50 + (($index * 11) % 40),
            'water7d' => 35 + (($index * 4) % 20),
            'alertCount' => $user->akses ? 0 : 1,
            'updated' => 'baru saja',
        ];
    }

    /**
     * @param  array<string, mixed>  $profile
     * @return array{history_24h: array<int, array<string, mixed>>, history_7d: array<int, array<string, mixed>>}
     */
    public static function buildHistory(array $profile): array
    {
        $soilOffsets = [-3, -2, 2, 0, 3, 1];
        $tempOffsets = [-1.5, -1.0, 1.0, 3.0, 2.0, 0.5];
        $airOffsets = [4, 5, -3, -8, -5, 0];
        $weekSoil = [-1, 2, -2, 0, 1, 3, 0];
        $weekTemp = [-2, -1, 0, 1, 2, 0, -1];
        $weekAir = [2, 0, 3, -1, -2, 1, 0];
        $times = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
        $days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

        $clamp = fn (float|int $value, int $min, int $max) => min($max, max($min, $value));
        $moisture = (float) ($profile['moisture'] ?? 0);
        $temp = (float) ($profile['temp'] ?? 0);
        $humidity = (float) ($profile['humidity'] ?? 0);

        $history24 = [];
        foreach ($times as $index => $time) {
            $history24[] = [
                'time' => $time,
                'soil' => (int) $clamp($moisture + $soilOffsets[$index], 0, 100),
                'temp' => round($temp + $tempOffsets[$index], 1),
                'air' => (int) $clamp($humidity + $airOffsets[$index], 0, 100),
            ];
        }

        $history7d = [];
        foreach ($days as $index => $day) {
            $history7d[] = [
                'time' => $day,
                'soil' => (int) $clamp($moisture + $weekSoil[$index], 0, 100),
                'temp' => round($temp + $weekTemp[$index], 1),
                'air' => (int) $clamp($humidity + $weekAir[$index], 0, 100),
            ];
        }

        return [
            'history_24h' => $history24,
            'history_7d' => $history7d,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function buildSensorRecord(User $user, int $index = 0): array
    {
        $profile = self::profileForUser($user, $index);
        $active = $user->akses !== false;
        $moisture = $active ? (int) ($profile['moisture'] ?? 0) : 0;
        $temp = $active ? (float) ($profile['temp'] ?? 0) : 0;
        $humidity = $active ? (int) ($profile['humidity'] ?? 0) : 0;
        $tandon = $active ? (int) ($profile['tandon'] ?? 0) : 0;
        $water7d = $active ? (float) ($profile['water7d'] ?? 0) : 0;
        $status = $active ? ($profile['status'] ?? 'Terhubung') : 'Nonaktif';
        $history = self::buildHistory([
            'moisture' => $moisture,
            'temp' => $temp,
            'humidity' => $humidity,
        ]);

        $now = Carbon::now();

        return [
            'id_sensor' => 'sensor_'.$user->id_user,
            'id_user' => $user->id_user,
            'nama_pengguna' => $user->nama ?? '',
            'device' => $user->device ?: ($profile['device'] ?? null),
            'sensor_tanah' => $moisture.'%',
            'sensor_suhu' => number_format($temp, 1, '.', '').'°C',
            'sensor_udara' => $humidity.'%',
            'level_tandon' => $tandon.'%',
            'nilai_tanah' => $moisture,
            'nilai_suhu' => $temp,
            'nilai_udara' => $humidity,
            'nilai_tandon' => $tandon,
            'status' => $status,
            'alert_count' => $active ? (int) ($profile['alertCount'] ?? 0) : 0,
            'water_7d' => $water7d,
            'updated_label' => $active ? ($profile['updated'] ?? 'baru saja') : 'nonaktif',
            'history_24h' => $history['history_24h'],
            'history_7d' => $history['history_7d'],
            'create_at' => $now,
            'update_at' => $now,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function buildScansForUser(User $user, int $userIndex, int $days = 30): array
    {
        $scans = [];
        $today = Carbon::now()->startOfDay();

        for ($day = 0; $day < $days; $day++) {
            $date = $today->copy()->subDays($day);
            $key = $date->toDateString();
            $condition = self::SCAN_CONDITIONS[($day + $userIndex * 2) % count(self::SCAN_CONDITIONS)];
            $soil = 12 + (($day * 7 + $userIndex * 13) % 62);
            $temp = 24 + ((($day * 3 + $userIndex * 5) % 90) / 10);
            $hum = 55 + (($day * 5 + $userIndex * 7) % 30);

            $scans[] = [
                'date' => $key,
                'soil' => $soil,
                'temp' => round($temp, 1),
                'hum' => $hum,
                'condition' => $condition,
                'isHealthy' => $condition === 'Sehat',
                'createdAt' => Carbon::parse($key.' 08:00:00'),
            ];
        }

        return $scans;
    }
}
