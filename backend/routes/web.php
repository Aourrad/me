<?php

use Illuminate\Support\Facades\Route;

// Le frontend est servi par Nuxt ; ici on redirige la racine vers l'admin CMS.
Route::get('/', fn () => redirect('/admin'));
