<?php

namespace App\Support;

use App\Models\DataScanning;
use App\Models\RiwayatHapusDataScanning;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Padanan ensureScansForUsers / deleteScan pada lib/scans.js.
 */
class ScanService
{
    /**
     * @param  Collection<int, User>  $users
     * @return Collection<int, DataScanning>
     */
    public static function ensureForUsers(Collection $users): Collection
    {
        if ($users->isEmpty()) {
            return collect();
        }

        $scans = DataScanning::all();
        self::refreshDates($scans);

        $existingIds = $scans->pluck('id_user')->filter()->unique();
        $existingNames = $scans->pluck('nama_pengguna')->filter()->unique();
        $added = collect();

        foreach ($users as $index => $user) {
            $alreadyHasScan = $existingIds->contains($user->id_user)
                || $existingNames->contains($user->nama);

            if ($alreadyHasScan) {
                continue;
            }

            foreach (FirestoreData::buildScansForUser($user, $index) as $sample) {
                $added->push(self::createFromSample($user, $sample));
            }
        }

        $scans = $scans->concat($added);

        $activeIds = $users->pluck('id_user')->all();
        $activeNames = $users->pluck('nama')->all();

        return $scans
            ->filter(function (DataScanning $scan) use ($activeIds, $activeNames) {
                if ($scan->id_user) {
                    return in_array($scan->id_user, $activeIds, true);
                }

                return in_array($scan->nama_pengguna, $activeNames, true);
            })
            ->values();
    }

    /**
     * @param  array<string, mixed>  $sample
     */
    public static function createFromSample(User $user, array $sample): DataScanning
    {
        $id = 'scan_'.Str::random(20);
        $when = $sample['createdAt'] ?? Carbon::parse($sample['date'].' 08:00:00');

        return DataScanning::create([
            'id_scan' => $id,
            'id_user' => $user->id_user,
            'id_sensor' => $user->device ?: 'sensor_'.$user->id_user,
            'nama_pengguna' => $user->nama,
            'hasil_scan' => $sample['condition'],
            'file_path' => 'scans/'.$id.'.jpg',
            'waktu_scan' => $when,
            'tanggal_scan' => $sample['date'],
            'date' => $sample['date'],
            'kelembapan_tanah' => $sample['soil'],
            'suhu' => $sample['temp'],
            'kelembapan_udara' => $sample['hum'],
            'is_sehat' => (bool) $sample['isHealthy'],
            'created_at' => $when,
        ]);
    }

    /**
     * Geser tanggal data contoh supaya scan terbaru selalu jatuh hari ini.
     *
     * @param  Collection<int, DataScanning>  $scans
     */
    private static function refreshDates(Collection $scans): void
    {
        $dates = $scans
            ->map(fn (DataScanning $scan) => self::dateKey($scan))
            ->filter(fn (?string $date) => (bool) preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $date))
            ->sort()
            ->values();

        if ($dates->isEmpty()) {
            return;
        }

        $latest = $dates->last();
        $today = Carbon::now()->toDateString();
        $shift = (int) round((strtotime($today) - strtotime($latest)) / 86400);

        if ($shift === 0) {
            return;
        }

        foreach ($scans as $scan) {
            $current = self::dateKey($scan);
            if (! $current) {
                continue;
            }

            $nextDate = Carbon::parse($current)->addDays($shift)->toDateString();
            $when = $scan->waktu_scan
                ? $scan->waktu_scan->copy()->addDays($shift)
                : Carbon::parse($nextDate.' 08:00:00');

            $scan->tanggal_scan = $nextDate;
            $scan->date = $nextDate;
            $scan->waktu_scan = $when;
            $scan->created_at = $scan->created_at
                ? $scan->created_at->copy()->addDays($shift)
                : $when;
            $scan->save();
        }
    }

    public static function dateKey(DataScanning $scan): ?string
    {
        return $scan->tanggal_scan?->toDateString()
            ?: $scan->date?->toDateString()
            ?: $scan->waktu_scan?->toDateString();
    }

    public static function delete(string $id): bool
    {
        $scan = DataScanning::find($id);
        if (! $scan) {
            return false;
        }

        $historyId = 'riwayat_'.Str::random(20);

        RiwayatHapusDataScanning::create([
            'id_riwayat_data_scanning' => $historyId,
            'id_riwayat_data_scaning' => $historyId,
            'id_scan' => $scan->id_scan,
            'id_user' => $scan->id_user ?? '',
            'nama_pengguna' => $scan->nama_pengguna ?? '',
            'hasil_scan_terhapus' => $scan->hasil_scan ?? '',
            'file_terhapus' => $scan->file_path ?? '',
            'waktu_dihapus' => Carbon::now(),
            'data_scan' => $scan->toArray(),
        ]);

        $scan->delete();

        return true;
    }
}
