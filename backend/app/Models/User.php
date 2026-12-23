<?php

namespace App\Models;

use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements FilamentUser
{
    use Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /** Accès à l'admin Filament : ADMIN_EMAIL et ADMIN_EMAILS seulement, casse ignorée. */
    public function canAccessPanel(Panel $panel): bool
    {
        $admins = [config('admin.email'), ...explode(',', (string) config('admin.emails'))];
        $admins = array_map(fn ($email) => mb_strtolower(trim((string) $email)), $admins);

        return in_array(mb_strtolower($this->email), array_filter($admins), true);
    }
}
