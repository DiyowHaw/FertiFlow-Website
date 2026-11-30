<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $email = fake()->unique()->safeEmail();

        return [
            'id_user' => 'user_'.Str::random(20),
            'nama' => fake()->name(),
            'email' => $email,
            'email_lower' => strtolower($email),
            'password' => 'password123',
            'device' => 'ESP32-'.strtoupper(Str::random(4)),
            'akses' => true,
            'bahasa' => 'id',
            'tema' => 'light',
            'create_at' => now(),
            'update_at' => now(),
        ];
    }
}
