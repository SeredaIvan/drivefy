<?php

namespace App\Validator;

class ReviewValidator
{
    public function validate(array $data): array
    {
        $rating = $data['rating'] ?? null;
        $comment = $data['comment'] ?? null;
        $clientId = $data['client_id'] ?? null;
        $carId = $data['car_id'] ?? null;

        $errors = [];

        if (!$clientId) {
            $errors[] = 'Client ID is required.';
        }

        if (!$carId) {
            $errors[] = 'Car ID is required.';
        }

        if ($rating === null || !is_numeric($rating) || $rating < 1 || $rating > 5) {
            $errors[] = 'Rating must be an integer between 1 and 5.';
        }

        if (empty($comment)) {
            $errors[] = 'Comment is required.';
        }

        return $errors;
    }
}
