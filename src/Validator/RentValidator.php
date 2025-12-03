<?php

namespace App\Validator;

use App\Enum\RentStatus;

class RentValidator
{
    public function validate(array $data): array
    {
        $errors = [];

        if (empty($data['client_id']) || !is_numeric($data['client_id'])) {
            $errors[] = "client_id must be numeric";
        }

        if (empty($data['car_id']) || !is_numeric($data['car_id'])) {
            $errors[] = "car_id must be numeric";
        }

        if (empty($data['employee_id']) || !is_numeric($data['employee_id'])) {
            $errors[] = "employee_id must be numeric";
        }

        if (empty($data['start_date']) || !strtotime($data['start_date'])) {
            $errors[] = "start_date is not a valid date";
        }

        if (empty($data['end_date']) || !strtotime($data['end_date'])) {
            $errors[] = "end_date is not a valid date";
        }

        if (!empty($data['start_date']) && !empty($data['end_date'])) {
            if (strtotime($data['start_date']) > strtotime($data['end_date'])) {
                $errors[] = "start_date cannot be after end_date";
            }
        }

        if (empty($data['total_amount']) || !is_numeric($data['total_amount'])) {
            $errors[] = "total_amount must be numeric";
        }

        $availableStatuses = array_map(fn($c) => $c->value, RentStatus::cases());

        if (empty($data['status']) || !in_array($data['status'], $availableStatuses, true)) {
            $errors[] = "Invalid status";
        }

        return $errors;
    }
}
