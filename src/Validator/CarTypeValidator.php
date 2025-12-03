<?php

namespace App\Validator;

use App\Entity\CarType;
use App\Repository\CarTypeRepository;

class CarTypeValidator
{
    public function __construct(
        private CarTypeRepository $repository
    ) {}

    public function validate(string $name, ?CarType $existing = null): array
    {
        $errors = [];

        if (empty(trim($name))) {
            $errors['name'] = 'Назва не може бути порожньою';
        } elseif (strlen($name) > 50) {
            $errors['name'] = 'Назва не може бути довшою за 50 символів';
        }

        return $errors;
    }

    public function isValid(string $name, ?CarType $existing = null): bool
    {
        return empty($this->validate($name, $existing));
    }
}
