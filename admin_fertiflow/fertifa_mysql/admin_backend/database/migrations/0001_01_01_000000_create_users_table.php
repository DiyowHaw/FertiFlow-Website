<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel "users" disamakan dengan collection "users" di Firestore:
     * nama field, tipe data, dan ID berupa string mengikuti dokumen Firebase.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->string('id_user', 64)->primary();
            $table->string('nama');
            $table->string('email')->unique();
            $table->string('email_lower')->nullable()->index();
            $table->string('password')->nullable();
            $table->string('device')->nullable();
            $table->string('id_sensor')->nullable();
            $table->boolean('akses')->default(true);
            $table->string('bahasa', 10)->default('id');
            $table->string('tema', 20)->default('light');
            $table->text('alamat')->nullable();
            $table->text('alamat_lahan')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->decimal('panjang_lahan', 10, 2)->nullable();
            $table->decimal('lebar_lahan', 10, 2)->nullable();
            $table->decimal('luas_lahan', 12, 2)->nullable();
            $table->string('auth_uid')->nullable();
            $table->dateTime('create_at')->nullable()->index();
            $table->dateTime('update_at')->nullable();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
