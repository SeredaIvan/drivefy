<?php

namespace App\Enum;

enum RentStatus: string
{
    case ACTIVE = 'active';
    case COMPLETED = 'completed';
    case CANCELED = 'cancelled';
}
