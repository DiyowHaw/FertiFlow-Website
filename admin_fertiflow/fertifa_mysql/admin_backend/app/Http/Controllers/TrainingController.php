<?php

namespace App\Http\Controllers;

use App\Models\DataTraining;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class TrainingController extends Controller
{
    /**
     * Padanan GET /api/admin/training pada backend Firebase.
     */
    public function index()
    {
        $datasets = DataTraining::where('id_training', '!=', 'pengaturan_model')
            ->get()
            ->map(fn (DataTraining $training) => [
                'id' => $training->id_training,
                'id_training' => $training->id_training,
                'id_user' => $training->id_user,
                'nama' => $training->nama,
                'file_path' => $training->file_path,
                'create_at' => $training->create_at?->toIso8601String(),
            ]);

        $model = DataTraining::find('pengaturan_model');

        return response()->json([
            'datasets' => $datasets,
            'akurasi' => (float) ($model->akurasi ?? 0),
        ]);
    }

    /**
     * Padanan POST /api/kirim-akurasi: simpan akurasi ke dokumen
     * data_training/pengaturan_model.
     */
    public function storeAccuracy(Request $request)
    {
        $validated = $request->validate([
            // Kolom di MySQL adalah decimal(5,2): terima 0 sampai 999.99
            // supaya nilai di luar jangkauan tidak menyebabkan error SQL 500.
            'akurasi' => ['required', 'numeric', 'between:0,999.99'],
        ]);

        $akurasi = (float) $validated['akurasi'];

        DataTraining::updateOrCreate(
            ['id_training' => 'pengaturan_model'],
            [
                'akurasi' => $akurasi,
                'updated_at' => Carbon::now(),
            ]
        );

        return response()->json([
            'status' => 'Sukses diterima Laravel!',
            'data_tersimpan' => $akurasi,
        ]);
    }

    /**
     * Padanan GET /api/ambil-akurasi.
     */
    public function accuracy()
    {
        $model = DataTraining::find('pengaturan_model');

        return response()->json([
            'akurasi' => (float) ($model->akurasi ?? 0),
        ]);
    }
}
