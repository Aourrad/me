<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $password = config('admin.password');

        // « password » est aussi refusé : l'entrypoint copie .env.example dans .env.
        if (app()->environment('production') && in_array(trim((string) $password), ['', 'password'], true)) {
            throw new RuntimeException('ADMIN_PASSWORD doit être défini en production (ni vide, ni « password »).');
        }

        User::firstOrCreate(
            ['email' => config('admin.email')],
            [
                'name' => 'Admin ÉPURE',
                'password' => Hash::make($password ?: 'password'),
                'email_verified_at' => now(),
            ],
        );

        // Les seeders de démonstration réécrivent à chaque passage : jamais en production.
        $this->call([
            ...app()->environment('production') ? [] : [ArticleSeeder::class, PageSeeder::class],
            HomeContentSeeder::class,
        ]);
    }
}
