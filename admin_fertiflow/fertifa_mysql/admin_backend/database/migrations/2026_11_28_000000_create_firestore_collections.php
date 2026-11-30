<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Delapan collection Firestore dipetakan menjadi tabel MySQL dengan
     * nama tabel dan nama kolom yang sama seperti dokumen Firebase.
     *
     * admin, users (lihat migration users), aktivitas_sensor,
     * data_scanning, data_training, riwayat_hapus_pengguna,
     * riwayat_hapus_data_scanning, kritik_saran.
     */
    public function up(): void
    {
        Schema::create('admin', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('name')->nullable();
            $table->string('email')->unique();
            $table->string('password');
            $table->dateTime('create_at')->nullable();
            $table->dateTime('update_at')->nullable();
        });

        Schema::create('aktivitas_sensor', function (Blueprint $table) {
            $table->string('id_sensor', 64)->primary();
            $table->string('id_user', 64)->index();
            $table->string('nama_pengguna')->nullable();
            $table->string('device')->nullable();
            $table->string('sensor_tanah', 20)->nullable();
            $table->string('sensor_suhu', 20)->nullable();
            $table->string('sensor_udara', 20)->nullable();
            $table->string('level_tandon', 20)->nullable();
            $table->integer('nilai_tanah')->nullable();
            $table->decimal('nilai_suhu', 5, 1)->nullable();
            $table->integer('nilai_udara')->nullable();
            $table->integer('nilai_tandon')->nullable();
            $table->string('status', 40)->default('Terhubung');
            $table->integer('alert_count')->default(0);
            $table->decimal('water_7d', 5, 1)->default(0);
            $table->string('updated_label', 40)->nullable();
            $table->json('history_24h')->nullable();
            $table->json('history_7d')->nullable();
            $table->dateTime('create_at')->nullable();
            $table->dateTime('update_at')->nullable();
        });

        Schema::create('data_scanning', function (Blueprint $table) {
            $table->string('id_scan', 64)->primary();
            $table->string('id_user', 64)->nullable()->index();
            $table->string('id_sensor', 64)->nullable();
            $table->string('nama_pengguna')->nullable();
            $table->string('hasil_scan')->nullable();
            $table->string('file_path')->nullable();
            $table->dateTime('waktu_scan')->nullable();
            $table->date('tanggal_scan')->nullable()->index();
            $table->date('date')->nullable();
            $table->integer('kelembapan_tanah')->nullable();
            $table->decimal('suhu', 5, 1)->nullable();
            $table->integer('kelembapan_udara')->nullable();
            $table->boolean('is_sehat')->default(true);
            $table->dateTime('created_at')->nullable();
        });

        Schema::create('data_training', function (Blueprint $table) {
            $table->string('id_training', 64)->primary();
            $table->string('id_user', 64)->nullable();
            $table->string('nama')->nullable();
            $table->string('file_path')->nullable();
            $table->decimal('akurasi', 5, 2)->nullable();
            $table->dateTime('create_at')->nullable();
            $table->dateTime('updated_at')->nullable();
        });

        Schema::create('riwayat_hapus_pengguna', function (Blueprint $table) {
            $table->string('id_riwayat_pengguna', 64)->primary();
            $table->string('id_user', 64)->index();
            $table->string('nama_terhapus')->nullable();
            $table->string('email_terhapus')->nullable();
            $table->string('device')->nullable();
            $table->boolean('akses')->default(true);
            $table->dateTime('create_at')->nullable();
            $table->dateTime('waktu_dihapus')->nullable()->index();
            $table->json('sensor_data')->nullable();
            $table->json('scan_data')->nullable();
            $table->json('user_data')->nullable();
        });

        Schema::create('riwayat_hapus_data_scanning', function (Blueprint $table) {
            $table->string('id_riwayat_data_scanning', 64)->primary();
            $table->string('id_riwayat_data_scaning', 64)->nullable();
            $table->string('id_scan', 64)->nullable();
            $table->string('id_user', 64)->nullable();
            $table->string('nama_pengguna')->nullable();
            $table->string('hasil_scan_terhapus')->nullable();
            $table->string('file_terhapus')->nullable();
            $table->dateTime('waktu_dihapus')->nullable();
            $table->json('data_scan')->nullable();
        });

        Schema::create('kritik_saran', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('nama')->nullable();
            $table->string('email')->nullable();
            $table->string('subjek')->nullable();
            $table->text('kritik_saran')->nullable();
            $table->string('excerpt', 255)->nullable();
            $table->string('status', 20)->default('unread')->index();
            $table->text('tanggapan')->nullable();
            $table->dateTime('pesan_dikirim')->nullable()->index();
            $table->dateTime('dibaca_pada')->nullable();
            $table->dateTime('ditanggapi_pada')->nullable();
            $table->dateTime('update_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kritik_saran');
        Schema::dropIfExists('riwayat_hapus_data_scanning');
        Schema::dropIfExists('riwayat_hapus_pengguna');
        Schema::dropIfExists('data_training');
        Schema::dropIfExists('data_scanning');
        Schema::dropIfExists('aktivitas_sensor');
        Schema::dropIfExists('admin');
    }
};
