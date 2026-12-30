<?php

use App\Models\ProjectRequest;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Purge des demandes sans activité (config/contact.php, « retention_months »).
Schedule::command('model:prune', ['--model' => [ProjectRequest::class]])->daily();
