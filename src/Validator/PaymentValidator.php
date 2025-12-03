<?php

namespace App\Validator;

class PaymentValidator
{
    public function validate(array $data): array
    {
        $errors = [];

        if (empty($data['rent_id'])) {
            $errors[] = "rent_id is required";
        }

        if (empty($data['payment_date'])) {
            $errors[] = "payment_date is required";
        } elseif (!\DateTime::createFromFormat('Y-m-d', $data['payment_date'])) {
            $errors[] = "payment_date must be in format Y-m-d";
        }

        if (empty($data['amount'])) {
            $errors[] = "amount is required";
        } elseif (!is_numeric($data['amount'])) {
            $errors[] = "amount must be numeric";
        }

        if (empty($data['method'])) {
            $errors[] = "method is required";
        }

        return $errors;
    }
}
