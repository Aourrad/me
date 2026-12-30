<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum ProjectRequestStatus: string implements HasColor, HasLabel
{
    case New = 'new';
    case Qualifying = 'qualifying';
    case ToContact = 'to_contact';
    case Contacted = 'contacted';
    case Meeting = 'meeting';
    case QuoteTodo = 'quote_todo';
    case QuoteSent = 'quote_sent';
    case Accepted = 'accepted';
    case InProgress = 'in_progress';
    case Done = 'done';
    case Refused = 'refused';
    case Archived = 'archived';

    /** Relation client : comptées comme acceptées, jamais purgées. */
    public const WON = [self::Accepted, self::InProgress, self::Done];

    /** Une action est attendue de ma part. */
    public const TODO = [self::New, self::Qualifying, self::ToContact, self::QuoteTodo];

    /** « À contacter » ou au-delà. */
    public const QUALIFIED = [self::ToContact, self::Contacted, self::Meeting, self::QuoteTodo, self::QuoteSent, ...self::WON];

    public function getLabel(): string
    {
        return match ($this) {
            self::New => 'Nouvelle',
            self::Qualifying => 'En cours de qualification',
            self::ToContact => 'À contacter',
            self::Contacted => 'Contactée',
            self::Meeting => 'Rendez-vous prévu',
            self::QuoteTodo => 'Devis à préparer',
            self::QuoteSent => 'Devis envoyé',
            self::Accepted => 'Acceptée',
            self::InProgress => 'En cours',
            self::Done => 'Terminée',
            self::Refused => 'Refusée',
            self::Archived => 'Archivée',
        };
    }

    public function getColor(): string
    {
        return match (true) {
            in_array($this, self::TODO, true) => 'warning',
            in_array($this, self::WON, true) => 'success',
            $this === self::Refused => 'danger',
            $this === self::Archived => 'gray',
            default => 'info',
        };
    }
}
