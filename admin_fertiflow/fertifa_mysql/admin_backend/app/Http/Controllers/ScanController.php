<?php

namespace App\Http\Controllers;

use App\Models\DataScanning;
use App\Models\User;
use App\Support\ScanService;

class ScanController extends Controller
{
    public function index()
    {
        $users = User::orderByDesc('create_at')->get()->values();
        $scans = ScanService::ensureForUsers($users);

        $nameById = $users->pluck('nama', 'id_user');

        $sorted = $scans->sort(function (DataScanning $a, DataScanning $b) {
            $aDate = (string) ScanService::dateKey($a);
            $bDate = (string) ScanService::dateKey($b);

            if ($aDate !== $bDate) {
                return strcmp($bDate, $aDate);
            }

            return ($b->created_at?->timestamp ?? 0) <=> ($a->created_at?->timestamp ?? 0);
        })->values();

        return response()->json([
            'user_count' => $users->count(),
            'scans' => $sorted->map(fn (DataScanning $scan) => $this->formatScan($scan, $nameById))->all(),
        ]);
    }

    public function destroy(string $id)
    {
        if (! ScanService::delete($id)) {
            return response()->json([
                'message' => 'Data scanning tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Data scanning berhasil dihapus',
        ]);
    }

    /**
     * @param  \Illuminate\Support\Collection<string, string>  $nameById
     * @return array<string, mixed>
     */
    private function formatScan(DataScanning $scan, $nameById): array
    {
        $condition = $scan->hasil_scan ?: 'Sehat';
        $isHealthy = $scan->is_sehat !== null
            ? (bool) $scan->is_sehat
            : $condition === 'Sehat';

        return [
            'id' => $scan->id_scan,
            'date' => ScanService::dateKey($scan) ?? '',
            'user' => $nameById[$scan->id_user] ?? $scan->nama_pengguna ?? '',
            'soil' => (int) ($scan->kelembapan_tanah ?? 0),
            'temp' => (float) ($scan->suhu ?? 0),
            'hum' => (int) ($scan->kelembapan_udara ?? 0),
            'condition' => $condition,
            'isHealthy' => $isHealthy,
        ];
    }
}
