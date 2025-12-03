<?php

namespace App\Enum;

enum PaymentEnum:string
{
    case CARD= 'card';
    case CASH = 'cash';
    case TRANSFER ='transfer';
}