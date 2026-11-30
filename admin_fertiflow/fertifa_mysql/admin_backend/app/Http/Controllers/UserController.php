<?php

namespace App\Http\Controllers;

use App\Models\AktivitasSensor;
use App\Models\DataScanning;
use App\Models\RiwayatHapusPengguna;
use App\Models\User;
use App\Support\SensorService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class UserController extends Controller
{
    public function index()
    {
        $users = User::orderByDesc('create_at')
            ->get()
            ->map(fn (User $user) => $this->formatUser($user));

        return response()->json([
            'users' => $users,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'address' => 'nullable|string|max:2000',
            'farm_address' => 'nullable|string|max:2000',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'land_length' => 'nullable|numeric|min:0',
            'land_width' => 'nullable|numeric|min:0',
            'land_area' => 'nullable|numeric|min:0',
            'device' => 'nullable|string|max:255',
            'akses' => 'sometimes|boolean',
            'send_invite' => 'sometimes|boolean',
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email belum valid.',
            'email.unique' => 'Email sudah terdaftar. Gunakan email lain.',
            'latitude.numeric' => 'Koordinat lintang harus berupa angka.',
            'longitude.numeric' => 'Koordinat bujur harus berupa angka.',
            'land_length.numeric' => 'Panjang lahan harus berupa angka.',
            'land_width.numeric' => 'Lebar lahan harus berupa angka.',
            'land_area.numeric' => 'Luas lahan harus berupa angka.',
        ]);

        $emailLower = strtolower(trim($validated['email']));
        $emailInTrash = RiwayatHapusPengguna::where('email_terhapus', $validated['email'])
            ->orWhere('email_terhapus', $emailLower)
            ->exists();

        if ($emailInTrash) {
            return response()->json([
                'message' => 'Data pengguna belum valid.',
                'errors' => [
                    'email' => ['Email sudah terdaftar. Gunakan email lain.'],
                ],
            ], 422);
        }

        $id = 'user_'.Str::random(20);
        $now = Carbon::now();
        $landLength = $validated['land_length'] ?? null;
        $landWidth = $validated['land_width'] ?? null;
        $landArea = $validated['land_area'] ?? (
            $landLength !== null && $landWidth !== null ? $landLength * $landWidth : null
        );

        $user = User::create([
            'id_user' => $id,
            'nama' => $validated['name'],
            'email' => $validated['email'],
            'email_lower' => $emailLower,
            'password' => 'password123',
            'device' => $validated['device'] ?? null,
            'id_sensor' => ! empty($validated['device']) ? 'sensor_'.$id : null,
            'akses' => $validated['akses'] ?? true,
            'bahasa' => 'id',
            'tema' => 'light',
            'alamat' => $validated['address'] ?? null,
            'alamat_lahan' => $validated['farm_address'] ?? null,
            'latitude' => $validated['latitude'] ?? null,
            'longitude' => $validated['longitude'] ?? null,
            'panjang_lahan' => $landLength,
            'lebar_lahan' => $landWidth,
            'luas_lahan' => $landArea,
            'create_at' => $now,
            'update_at' => $now,
        ]);

        SensorService::createForUser($user, 0);

        if ($validated['send_invite'] ?? false) {
            Log::info('Permintaan undangan pengguna baru', [
                'user_id' => $user->id_user,
                'email' => $user->email,
            ]);
        }

        return response()->json([
            'message' => 'Pengguna berhasil ditambahkan',
            'user' => $this->formatUser($user),
        ], 201);
    }

    public function toggleAccess(Request $request, User $user)
    {
        $validated = $request->validate([
            'akses' => 'required|boolean',
        ]);

        $user->update([
            'akses' => $validated['akses'],
            'update_at' => Carbon::now(),
        ]);

        return response()->json([
            'message' => 'Akses pengguna diperbarui',
            'akses' => (bool) $user->akses,
        ]);
    }

    public function destroy(User $user)
    {
        $this->moveToTrash($user);

        return response()->json([
            'message' => 'Pengguna berhasil dihapus',
        ]);
    }

    public function trashed()
    {
        $this->purgeExpired();

        $users = RiwayatHapusPengguna::orderByDesc('waktu_dihapus')
            ->get()
            ->map(fn (RiwayatHapusPengguna $history) => $this->formatTrashedUser($history));

        return response()->json([
            'active_count' => User::count(),
            'users' => $users,
        ]);
    }

    public function restore(string $id)
    {
        $history = RiwayatHapusPengguna::find($id);

        if (! $history) {
            return response()->json([
                'message' => 'Pengguna tidak ditemukan.',
            ], 404);
        }

        $this->restoreFromHistory($history);

        return response()->json([
            'message' => 'Pengguna berhasil dipulihkan',
            'user' => [
                'id' => $id,
                'name' => $history->nama_terhapus,
            ],
        ]);
    }

    public function restoreAll()
    {
        $this->purgeExpired();

        $histories = RiwayatHapusPengguna::orderByDesc('waktu_dihapus')->get();
        $count = 0;

        foreach ($histories as $history) {
            $this->restoreFromHistory($history);
            $count++;
        }

        return response()->json([
            'message' => "{$count} pengguna dipulihkan",
            'count' => $count,
        ]);
    }

    public function forceDelete(string $id)
    {
        $history = RiwayatHapusPengguna::find($id);

        // Endpoint ini khusus untuk riwayat. Pengguna aktif harus melewati
        // DELETE /admin/users/{user} terlebih dahulu agar datanya tersimpan
        // di riwayat sebelum dihapus permanen.
        if (! $history) {
            return response()->json([
                'message' => 'Pengguna tidak ditemukan di riwayat hapus.',
            ], 404);
        }

        $name = $history->nama_terhapus ?? 'Pengguna';

        AktivitasSensor::where('id_user', $id)->delete();
        DataScanning::where('id_user', $id)->delete();
        $history->delete();

        return response()->json([
            'message' => "{$name} dihapus permanen",
        ]);
    }

    public function forceDeleteAll()
    {
        $this->purgeExpired();

        $histories = RiwayatHapusPengguna::all();
        $count = 0;

        foreach ($histories as $history) {
            AktivitasSensor::where('id_user', $history->id_user)->delete();
            DataScanning::where('id_user', $history->id_user)->delete();
            $history->delete();
            $count++;
        }

        return response()->json([
            'message' => "{$count} pengguna dihapus permanen",
            'count' => $count,
        ]);
    }

    private function moveToTrash(User $user): void
    {
        $sensors = AktivitasSensor::where('id_user', $user->id_user)->get();
        $scans = DataScanning::where('id_user', $user->id_user)->get();
        $now = Carbon::now();

        RiwayatHapusPengguna::updateOrCreate(
            ['id_riwayat_pengguna' => $user->id_user],
            [
                'id_user' => $user->id_user,
                'nama_terhapus' => $user->nama,
                'email_terhapus' => $user->email,
                'device' => $user->device ?: $user->id_sensor,
                'akses' => (bool) $user->akses,
                'create_at' => $user->create_at ?? $now,
                'waktu_dihapus' => $now,
                'sensor_data' => $sensors->map->toArray()->all(),
                'scan_data' => $scans->map->toArray()->all(),
                'user_data' => $user->getAttributes(),
            ]
        );

        AktivitasSensor::where('id_user', $user->id_user)->delete();
        DataScanning::where('id_user', $user->id_user)->delete();
        $user->delete();
    }

    private function restoreFromHistory(RiwayatHapusPengguna $history): void
    {
        $stored = $history->user_data ?? [];
        $now = Carbon::now();

        $userData = array_merge($stored, [
            'id_user' => $history->id_user,
            'nama' => $stored['nama'] ?? $history->nama_terhapus,
            'email' => $stored['email'] ?? $history->email_terhapus,
            'akses' => ($stored['akses'] ?? true) !== false && $history->akses !== false,
            'device' => $stored['device'] ?? $history->device,
            'create_at' => $stored['create_at'] ?? $history->create_at ?? $now,
            'update_at' => $now,
        ]);

        unset($userData['deleted_at'], $userData['deletedAt'], $userData['authUid']);

        User::updateOrCreate(['id_user' => $history->id_user], $userData);

        foreach ($history->sensor_data ?? [] as $row) {
            $row['id_user'] = $row['id_user'] ?? $history->id_user;
            $row['id_sensor'] = $row['id_sensor'] ?? 'sensor_'.$history->id_user;
            AktivitasSensor::updateOrCreate(['id_sensor' => $row['id_sensor']], $row);
        }

        foreach ($history->scan_data ?? [] as $row) {
            $row['id_scan'] = $row['id_scan'] ?? 'scan_'.Str::random(20);
            $row['id_user'] = $row['id_user'] ?? $history->id_user;
            DataScanning::updateOrCreate(['id_scan' => $row['id_scan']], $row);
        }

        $history->delete();
    }

    private function purgeExpired(): void
    {
        $expired = RiwayatHapusPengguna::where('waktu_dihapus', '<=', Carbon::now()->subDays(30))->get();

        foreach ($expired as $history) {
            AktivitasSensor::where('id_user', $history->id_user)->delete();
            DataScanning::where('id_user', $history->id_user)->delete();
            $history->delete();
        }
    }

    private function formatUser(User $user): array
    {
        $landArea = $user->luas_lahan;
        if ($landArea === null && $user->panjang_lahan !== null && $user->lebar_lahan !== null) {
            $landArea = $user->panjang_lahan * $user->lebar_lahan;
        }

        return [
            'id' => $user->id_user,
            'id_user' => $user->id_user,
            'name' => $user->nama,
            'email' => $user->email,
            'device' => $user->device ?: $user->id_sensor,
            'akses' => $user->akses !== false,
            'date' => $user->create_at?->toIso8601String() ?? Carbon::now()->toIso8601String(),
            'address' => $user->alamat,
            'farm_address' => $user->alamat_lahan,
            'latitude' => $user->latitude,
            'longitude' => $user->longitude,
            'land_length' => $user->panjang_lahan,
            'land_width' => $user->lebar_lahan,
            'land_area' => $landArea,
        ];
    }

    private function formatTrashedUser(RiwayatHapusPengguna $history): array
    {
        $stored = $history->user_data ?? [];
        $deletedAt = $history->waktu_dihapus;
        $autoDeleteAt = $deletedAt?->copy()->addDays(30);
        $daysLeft = $autoDeleteAt
            ? max(0, (int) ceil(($autoDeleteAt->timestamp - Carbon::now()->timestamp) / 86400))
            : 0;

        return [
            'id' => $history->id_riwayat_pengguna,
            'name' => $history->nama_terhapus ?? $stored['nama'] ?? '',
            'email' => $history->email_terhapus ?? $stored['email'] ?? '',
            'device' => $history->device ?? $stored['device'] ?? $stored['id_sensor'] ?? null,
            'date' => ($history->create_at ?? null)?->toIso8601String(),
            'deleted_at' => $deletedAt?->toIso8601String(),
            'auto_delete_at' => $autoDeleteAt?->toIso8601String(),
            'days_left' => $daysLeft,
        ];
    }
}
