<?php

namespace App\Validator;

class MaintenanceRecordValidator
{
    /**
     * @param array $data
     * @return array<string>
     */
    public function validate(array $data): array
    {
        $errors = [];

        if (empty($data['car_id'])) {
            $errors[] = 'Car ID is required.';
        }

        if (empty($data['date'])) {
            $errors[] = 'Date is required.';
        } else {
            $date = \DateTime::createFromFormat('Y-m-d', $data['date']);
            if (!$date) {
                $errors[] = 'Invalid date format. Expected Y-m-d.';
            }
        }

        if (empty($data['description'])) {
            $errors[] = 'Description is required.';
        }

        if (empty($data['cost'])) {
            $errors[] = 'Cost is required.';
        } elseif (!is_numeric($data['cost'])) {
            $errors[] = 'Cost must be a numeric value.';
        }

        return $errors;
    }
}
