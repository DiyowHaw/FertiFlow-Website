<?php

namespace App\Support;

use App\Models\Admin;

/**
 * Token admin sederhana berbasis JWT (HS256).
 *
 * Frontend menyimpan token ini di localStorage dan mengirimnya lewat
 * header "Authorization: Bearer <token>". Formatnya tiga bagian
 * (header.payload.signature) sehingga dikenali sebagai token yang valid
 * oleh pengecekan di App.jsx.
 */
class AdminToken
{
    public const TTL_MINUTES = 720; // 12 jam

    public static function issue(Admin $admin, int $ttlMinutes = self::TTL_MINUTES): string
    {
        $now = time();

        $header = self::base64UrlEncode(json_encode([
            'alg' => 'HS256',
            'typ' => 'JWT',
        ]));

        $payload = self::base64UrlEncode(json_encode([
            'iss' => config('app.url'),
            'sub' => $admin->id,
            'name' => $admin->name,
            'email' => $admin->email,
            'iat' => $now,
            'exp' => $now + ($ttlMinutes * 60),
        ]));

        $signature = self::sign($header.'.'.$payload);

        return $header.'.'.$payload.'.'.$signature;
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function validate(string $token): ?array
    {
        $parts = explode('.', $token);

        if (count($parts) !== 3) {
            return null;
        }

        [$header, $payload, $signature] = $parts;

        if (! hash_equals(self::sign($header.'.'.$payload), $signature)) {
            return null;
        }

        $decoded = json_decode(self::base64UrlDecode($payload), true);

        if (! is_array($decoded)) {
            return null;
        }

        if (isset($decoded['exp']) && time() >= (int) $decoded['exp']) {
            return null;
        }

        return $decoded;
    }

    private static function sign(string $data): string
    {
        $key = (string) config('app.key');

        if (str_starts_with($key, 'base64:')) {
            $key = (string) base64_decode(substr($key, 7));
        }

        return self::base64UrlEncode(hash_hmac('sha256', $data, $key, true));
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;

        if ($remainder > 0) {
            $data .= str_repeat('=', 4 - $remainder);
        }

        return (string) base64_decode(strtr($data, '-_', '+/'));
    }
}
