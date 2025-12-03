<?php

namespace App\Validator;

class FineValidator
{
    public function validate(array $data): array
    {
        $errors = [];

        if (empty($data['rent_id'])) {
            $errors[] = 'Rent ID is required.';
        }

        if (empty($data['description'])) {
            $errors[] = 'Description is required.';
        }

        if (!isset($data['amount']) || !is_numeric($data['amount']) || (float)$data['amount'] < 0) {
            $errors[] = 'Amount must be a positive number.';
        }

        return $errors;
    }
}
