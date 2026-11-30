<?php

namespace App\Http\Controllers;

use App\Models\Feedback;
use App\Support\FirestoreData;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class FeedbackController extends Controller
{
    public function index()
    {
        $messages = Feedback::orderByDesc('pesan_dikirim')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Feedback $feedback) => $this->formatFeedback($feedback));

        return response()->json([
            'messages' => $messages,
        ]);
    }

    public function update(Request $request, Feedback $feedback)
    {
        $validated = $request->validate([
            'status' => ['sometimes', 'in:unread,read,replied'],
            'reply' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ]);

        $status = $validated['status'] ?? 'read';

        if ($status === 'replied') {
            $reply = array_key_exists('reply', $validated)
                ? trim((string) $validated['reply'])
                : trim((string) $feedback->tanggapan);

            if ($reply === '') {
                return response()->json([
                    'message' => 'Tanggapan tidak boleh kosong.',
                ], 422);
            }
        }

        $now = Carbon::now();

        $feedback->status = $status;

        if (array_key_exists('reply', $validated)) {
            $feedback->tanggapan = $validated['reply'];
        }

        if (in_array($status, ['read', 'replied'], true)) {
            $feedback->dibaca_pada = $now;
        }

        if ($status === 'replied') {
            $feedback->ditanggapi_pada = $now;
        }

        $feedback->update_at = $now;
        $feedback->save();

        return response()->json([
            'message' => 'Saran & masukan diperbarui',
            'feedback' => $this->formatFeedback($feedback),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatFeedback(Feedback $feedback): array
    {
        $fullText = (string) ($feedback->kritik_saran ?? '');
        $status = $feedback->status ?: ($feedback->tanggapan ? 'replied' : 'unread');

        return [
            'id' => $feedback->id,
            'user' => $feedback->nama ?: 'Pengguna',
            'email' => $feedback->email ?? '',
            'subject' => $feedback->subjek ?: 'Saran & Masukan',
            'excerpt' => $feedback->excerpt ?: $this->makeExcerpt($fullText),
            'fullText' => $fullText,
            'date' => FirestoreData::formatDate($feedback->pesan_dikirim),
            'status' => $status,
            'reply' => $feedback->tanggapan ?? '',
        ];
    }

    private function makeExcerpt(string $text, int $max = 70): string
    {
        $clean = trim((string) preg_replace('/\s+/', ' ', $text));

        return mb_strlen($clean) > $max ? mb_substr($clean, 0, $max).'...' : $clean;
    }
}
