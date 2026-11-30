<?php

namespace App\Http\Controllers;

use App\Models\AktivitasSensor;
use App\Models\RiwayatHapusPengguna;
use App\Models\User;
use App\Support\FirestoreData;
use App\Support\SensorService;

class DashboardController extends Controller
{
    public function index()
    {
        $users = User::orderByDesc('create_at')->get()->values();
        $sensors = SensorService::ensureForUsers($users);

        $rows = $users->map(function (User $user, int $index) use ($sensors) {
            $sensor = $this->formatSensorEntry($sensors->get($user->id_user), $user, $index);
            $active = $user->akses !== false;

            return [
                'id' => $user->id_user,
                'initials' => FirestoreData::initials($user->nama),
                'name' => $user->nama,
                'email' => $user->email,
                'joined' => FirestoreData::formatJoined($user->create_at),
                'status' => $active ? $sensor['status'] : 'Nonaktif',
                'moisture' => $active ? $sensor['moisture'] : 0,
                'updated' => $active ? $sensor['updated'] : 'nonaktif',
            ];
        })->values()->all();

        $totalUsers = $users->count();
        $activeNodes = $users->filter(fn (User $user) => $user->akses !== false)->count();
        $inactive = $totalUsers - $activeNodes;
        $drySoil = count(array_filter(
            $rows,
            fn (array $row) => $row['moisture'] > 0 && $row['moisture'] < 20
        ));

        return response()->json([
            'stats' => [
                'total_users' => $totalUsers,
                'active_nodes' => $activeNodes,
                'dry_soil' => $drySoil,
                'needs_attention' => $drySoil + $inactive,
                'connected_count' => count(array_filter(
                    $rows,
                    fn (array $row) => $row['status'] === 'Terhubung'
                )),
                'inactive_count' => $inactive,
                // Dibutuhkan dashboard frontend untuk menampilkan tautan
                // "lihat Riwayat" pada kartu total pengguna.
                'deleted_users' => RiwayatHapusPengguna::count(),
            ],
            'users' => $rows,
        ]);
    }

    public function sensors()
    {
        $users = User::orderByDesc('create_at')->get()->values();
        $sensors = SensorService::ensureForUsers($users);

        $deviceUsers = $users->filter(fn (User $user) => (bool) $user->device)->values();

        $list = $deviceUsers
            ->map(fn (User $user, int $index) => $this->formatSensorEntry(
                $sensors->get($user->id_user),
                $user,
                $index
            ))
            ->values()
            ->all();

        $activeSensors = array_filter(
            $list,
            fn (array $sensor) => $sensor['status'] !== 'Nonaktif'
        );

        $avgMoisture = count($activeSensors) > 0
            ? (int) round(array_sum(array_column($activeSensors, 'moisture')) / count($activeSensors))
            : 0;

        return response()->json([
            'summary' => [
                'connected_devices' => count($activeSensors),
                'total_devices' => count($list),
                'dry_soil' => count(array_filter(
                    $activeSensors,
                    fn (array $sensor) => $sensor['moisture'] < 20
                )),
                'alerts_24h' => array_sum(array_column($list, 'alertCount')),
                'avg_moisture' => $avgMoisture,
            ],
            'sensors' => $list,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatSensorEntry(?AktivitasSensor $entry, User $user, int $index): array
    {
        $data = $entry?->toArray() ?? FirestoreData::buildSensorRecord($user, $index);
        $active = $user->akses !== false
            && strtolower((string) ($data['status'] ?? 'Terhubung')) !== 'nonaktif';

        $moisture = $active
            ? (int) round($this->numberOrNull($data['nilai_tanah'] ?? null)
                ?? $this->parsePercent($data['sensor_tanah'] ?? null)
                ?? 0)
            : 0;
        $temp = $active
            ? (float) ($this->numberOrNull($data['nilai_suhu'] ?? null)
                ?? $this->parsePercent($data['sensor_suhu'] ?? null)
                ?? 0)
            : 0.0;
        $humidity = $active
            ? (int) round($this->numberOrNull($data['nilai_udara'] ?? null)
                ?? $this->parsePercent($data['sensor_udara'] ?? null)
                ?? 0)
            : 0;
        $tandon = $active
            ? (int) round($this->numberOrNull($data['nilai_tandon'] ?? null)
                ?? $this->parsePercent($data['level_tandon'] ?? null)
                ?? 0)
            : 0;

        $fallback = FirestoreData::buildHistory([
            'moisture' => $moisture,
            'temp' => $temp,
            'humidity' => $humidity,
        ]);

        return [
            'id' => $index + 1,
            'initials' => FirestoreData::initials($user->nama),
            'name' => $user->nama ?? $data['nama_pengguna'] ?? '',
            'device' => $data['device'] ?? $user->device ?? $data['id_sensor'] ?? '',
            'status' => $active ? ($data['status'] ?? 'Terhubung') : 'Nonaktif',
            'moisture' => $moisture,
            'temp' => $temp,
            'humidity' => $humidity,
            'tandon' => $tandon,
            'water7d' => $active ? (float) ($data['water_7d'] ?? 0) : 0.0,
            'alertCount' => $active ? (int) ($data['alert_count'] ?? 0) : 0,
            'updated' => $active ? ($data['updated_label'] ?? 'baru saja') : 'nonaktif',
            'history_24h' => ! empty($data['history_24h'])
                ? $data['history_24h']
                : $fallback['history_24h'],
            'history_7d' => ! empty($data['history_7d'])
                ? $data['history_7d']
                : $fallback['history_7d'],
        ];
    }

    private function numberOrNull(mixed $value): ?float
    {
        if ($value === null || $value === '') {
            return null;
        }

        return is_numeric($value) ? (float) $value : null;
    }

    private function parsePercent(mixed $value): ?float
    {
        if (preg_match('/-?\d+(\.\d+)?/', (string) $value, $matches)) {
            return (float) $matches[0];
        }

        return null;
    }
}
