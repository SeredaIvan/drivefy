<?php
namespace App\Validator;

class ClientValidator
{
    public function validate(array $data): array
    {
        $firstName = $data['first_name'] ?? '';
        $lastName = $data['last_name'] ?? '';
        $phone = $data['phone'] ?? '';
        $email = $data['email'] ?? '';
        $driverLicense = $data['driver_license_number'] ?? '';

        $errors = [];

        if (empty($firstName)) {
            $errors[] = 'First name is required.';
        }

        if (empty($lastName)) {
            $errors[] = 'Last name is required.';
        }

        if (!preg_match('/^\+?[0-9]{7,20}$/', $phone)) {
            $errors[] = 'Invalid phone number format.';
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors[] = 'Invalid email format.';
        }

        if (empty($driverLicense)) {
            $errors[] = 'Driver license number is required.';
        }

        return $errors;
    }
}
