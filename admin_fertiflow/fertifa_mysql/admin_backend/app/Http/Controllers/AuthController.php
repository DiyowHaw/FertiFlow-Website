<?php

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Support\AdminToken;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    /**
     * Login admin dan terbitkan token untuk frontend.
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email belum valid.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);

        $admin = Admin::where('email', $credentials['email'])->first();

        if (! $admin || $admin->password !== $credentials['password']) {
            return response()->json([
                'message' => 'Email atau kata sandi admin salah.',
            ], 422);
        }

        return response()->json([
            'message' => 'Login berhasil',
            'token' => AdminToken::issue($admin),
            'user' => [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
            ],
        ]);
    }

    /**
     * Token bersifat stateless; frontend cukup menghapus token di localStorage.
     */
    public function logout()
    {
        return response()->json([
            'message' => 'Logout berhasil',
        ]);
    }
}
