<?php

namespace App\Http\Middleware;

use App\Support\AdminToken;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateAdmin
{
    /**
     * Pastikan setiap request admin membawa token yang sah.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        $payload = $token ? AdminToken::validate($token) : null;

        if (! $payload) {
            return response()->json([
                'message' => 'Sesi admin tidak valid atau sudah berakhir. Silakan masuk kembali.',
            ], 401);
        }

        $request->attributes->set('admin', $payload);

        return $next($request);
    }
}
