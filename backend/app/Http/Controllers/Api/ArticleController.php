<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleCardResource;
use App\Http\Resources\ArticleResource;
use App\Models\Article;

class ArticleController extends Controller
{
    /** Liste du journal (articles publiés, récents d'abord). */
    public function index()
    {
        $articles = Article::published()
            ->orderByDesc('published_at')
            ->get();

        return ArticleCardResource::collection($articles);
    }

    /** Article complet par slug (404 si absent ou non publié). */
    public function show(string $slug)
    {
        $article = Article::published()->where('slug', $slug)->firstOrFail();

        return new ArticleResource($article);
    }
}
