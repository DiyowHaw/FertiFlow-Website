<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\ScanController;
use App\Http\Controllers\TrainingController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Autentikasi admin
|--------------------------------------------------------------------------
| Endpoint publik: login. Semua endpoint /admin lainnya dilindungi token.
*/
Route::get('/health', [HealthController::class, 'index']);
Route::post('/admin/login', [AuthController::class, 'login']);

Route::middleware('admin.token')->group(function () {
    Route::post('/admin/logout', [AuthController::class, 'logout']);

    Route::get('/admin/dashboard', [DashboardController::class, 'index']);
    Route::get('/admin/sensors', [DashboardController::class, 'sensors']);

    Route::get('/admin/users/trashed', [UserController::class, 'trashed']);
    Route::post('/admin/users/restore-all', [UserController::class, 'restoreAll']);
    Route::delete('/admin/users/trashed', [UserController::class, 'forceDeleteAll']);
    Route::patch('/admin/users/{id}/restore', [UserController::class, 'restore']);
    Route::delete('/admin/users/{id}/force', [UserController::class, 'forceDelete']);

    Route::get('/admin/users', [UserController::class, 'index']);
    Route::post('/admin/users', [UserController::class, 'store']);
    Route::patch('/admin/users/{user}/access', [UserController::class, 'toggleAccess']);
    Route::delete('/admin/users/{user}', [UserController::class, 'destroy']);

    Route::get('/admin/scans', [ScanController::class, 'index']);
    Route::delete('/admin/scans/{id}', [ScanController::class, 'destroy']);

    Route::get('/admin/feedback', [FeedbackController::class, 'index']);
    Route::patch('/admin/feedback/{feedback}', [FeedbackController::class, 'update']);

    Route::get('/admin/training', [TrainingController::class, 'index']);
});

/*
|--------------------------------------------------------------------------
| Integrasi model scanning (mis. notebook Colab)
|--------------------------------------------------------------------------
| Sengaja publik agar proses pengiriman akurasi dari luar tetap bisa
| memanggil tanpa token admin.
*/
Route::post('/kirim-akurasi', [TrainingController::class, 'storeAccuracy']);
Route::get('/ambil-akurasi', [TrainingController::class, 'accuracy']);
