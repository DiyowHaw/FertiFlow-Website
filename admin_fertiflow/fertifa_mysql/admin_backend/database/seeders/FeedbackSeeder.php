<?php

namespace Database\Seeders;

use App\Models\Feedback;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class FeedbackSeeder extends Seeder
{
    public function run(): void
    {
        $messages = [
            [
                'nama' => 'Siti Rahmawati',
                'email' => 'siti.r@contoh.com',
                'subjek' => 'Notifikasi saat air tandon hampir habis',
                'kritik_saran' => 'Mohon ditambahkan notifikasi ke HP kalau air di tandon tinggal sedikit (misalnya di bawah 20%), supaya saya bisa segera mengisi ulang sebelum jadwal penyiraman otomatis berjalan.',
                'status' => 'unread',
                'tanggapan' => null,
                'date' => '2026-11-19',
            ],
            [
                'nama' => 'Budi Santoso',
                'email' => 'budi.s@contoh.com',
                'subjek' => 'Grafik kelembapan sulit dibaca di HP',
                'kritik_saran' => 'Di layar HP saya angka di grafik kelembapan terlalu kecil dan garisnya agak berdempetan saat dilihat dalam mode potret. Mungkin bisa diperbesar ukuran font sumbunya.',
                'status' => 'unread',
                'tanggapan' => null,
                'date' => '2026-11-18',
            ],
            [
                'nama' => 'Andi Pratama',
                'email' => 'andi.p@contoh.com',
                'subjek' => 'Ekspor laporan bulanan ke PDF',
                'kritik_saran' => 'Akan sangat membantu kalau ada tombol untuk mengunduh laporan rekap sensor dan penyiraman bulanan dalam format PDF untuk arsip kelompok tani.',
                'status' => 'unread',
                'tanggapan' => null,
                'date' => '2026-11-17',
            ],
            [
                'nama' => 'Ahmad Fauzi',
                'email' => 'ahmad.f@contoh.com',
                'subjek' => 'Jadwal siram berbeda tiap hari',
                'kritik_saran' => 'Saya ingin jadwal penyiraman bisa diatur berbeda untuk hari tertentu, karena kebutuhan air saat pemupukan mingguan berbeda dengan hari biasa.',
                'status' => 'read',
                'tanggapan' => null,
                'date' => '2026-11-16',
            ],
            [
                'nama' => 'Rina Kusuma',
                'email' => 'rina.k@contoh.com',
                'subjek' => 'Hasil scan daun kadang kurang tepat',
                'kritik_saran' => 'Beberapa kali daun yang terkena kutu kebul terbaca sebagai keriting daun saat pencahayaan sore hari. Mohon ditingkatkan akurasinya pada kondisi cahaya redup.',
                'status' => 'replied',
                'tanggapan' => 'Terima kasih masukannya Bu Rina. Tim kami sedang melatih ulang model dengan dataset pencahayaan sore agar deteksi kutu kebul lebih akurat.',
                'date' => '2026-11-15',
            ],
            [
                'nama' => 'Wayan Putra',
                'email' => 'wayan.p@contoh.com',
                'subjek' => 'Perangkat sering putus saat hujan deras',
                'kritik_saran' => 'Ketika hujan deras, data sensor berhenti masuk kira-kira satu jam lalu tersambung lagi otomatis. Apakah data selama offline tetap tersimpan di memori alat?',
                'status' => 'read',
                'tanggapan' => null,
                'date' => '2026-11-13',
            ],
            [
                'nama' => 'Siti Rahmawati',
                'email' => 'siti.r@contoh.com',
                'subjek' => 'Aplikasi sangat membantu',
                'kritik_saran' => 'Sejak memakai FertiFlow, penyiraman jadi lebih teratur dan saya bisa memantau kelembapan tanah kebun cabai dari rumah tanpa harus bolak-balik mengecek.',
                'status' => 'replied',
                'tanggapan' => 'Senang mendengarnya Bu Siti! Semoga hasil panen cabainya semakin melimpah.',
                'date' => '2026-11-10',
            ],
            [
                'nama' => 'Ahmad Fauzi',
                'email' => 'ahmad.f@contoh.com',
                'subjek' => 'Mode hemat daya untuk baterai cadangan',
                'kritik_saran' => 'Kalau listrik padam dan perangkat memakai baterai cadangan, sebaiknya interval kirim data otomatis berubah jadi per 15 menit supaya baterai lebih awet.',
                'status' => 'read',
                'tanggapan' => null,
                'date' => '2026-11-08',
            ],
        ];

        foreach ($messages as $index => $message) {
            $sentAt = Carbon::parse($message['date'])->setTime(9, 0);

            Feedback::updateOrCreate(
                ['id' => 'feedback_'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT)],
                [
                    'nama' => $message['nama'],
                    'email' => $message['email'],
                    'subjek' => $message['subjek'],
                    'kritik_saran' => $message['kritik_saran'],
                    'status' => $message['status'],
                    'tanggapan' => $message['tanggapan'],
                    'pesan_dikirim' => $sentAt,
                    'dibaca_pada' => $message['status'] === 'unread' ? null : $sentAt,
                    'ditanggapi_pada' => $message['status'] === 'replied' ? $sentAt : null,
                    'update_at' => $sentAt,
                ]
            );
        }
    }
}
