<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;

class HealthController extends Controller
{
    /**
     * Pemeriksaan singkat bahwa API dan koneksi MySQL-nya hidup.
     */
    public function index()
    {
        try {
            DB::connection()->getPdo();

            return response()->json([
                'status' => 'ok',
                'database' => DB::connection()->getDatabaseName(),
                'connection' => 'mysql',
            ]);
        } catch (\Throwable $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'Koneksi database gagal.',
            ], 503);
        }
    }
}
