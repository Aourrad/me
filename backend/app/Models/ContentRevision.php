<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Contenu tel qu'il était AVANT une écriture ; jamais modifié ensuite. */
class ContentRevision extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['page_id', 'version', 'sections', 'reason', 'user_id'];

    protected $casts = ['sections' => 'array', 'version' => 'integer'];
}
