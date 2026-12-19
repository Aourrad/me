<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Compte admin par défaut (à changer en prod via ADMIN_* / artisan).
        User::firstOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@epure.studio')],
            [
                'name' => 'Admin ÉPURE',
                'password' => Hash::make(env('ADMIN_PASSWORD', 'password')),
                'email_verified_at' => now(),
            ],
        );

        $this->call([
            ArticleSeeder::class,
            PageSeeder::class,
            HomeContentSeeder::class,
        ]);
    }
}
