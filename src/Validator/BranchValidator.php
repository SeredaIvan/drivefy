<?php

namespace App\Validator;

use App\Entity\Branch;
use App\Repository\BranchRepository;

class BranchValidator
{
    public function __construct(
        private BranchRepository $branchRepository
    ) {
    }

    public function validate(
        string $name,
        string $address,
        string $phone,
        ?Branch $existingBranch = null
    ): array {
        $errors = [];

        if (empty(trim($name))) {
            $errors['name'] = 'Назва не може бути порожньою';
        } elseif (strlen($name) > 100) {
            $errors['name'] = 'Назва не може бути довшою за 100 символів';
        }

        if (empty(trim($address))) {
            $errors['address'] = 'Адреса не може бути порожньою';
        } elseif (strlen($address) > 255) {
            $errors['address'] = 'Адреса не може бути довшою за 255 символів';
        }

        if (empty(trim($phone))) {
            $errors['phone'] = 'Телефон не може бути порожнім';
        } elseif (strlen($phone) > 20) {
            $errors['phone'] = 'Телефон не може бути довшим за 20 символів';
        } elseif (!preg_match('/^[\d\s\+\-\(\)]+$/', $phone)) {
            $errors['phone'] = 'Телефон має неправильний формат';
        }

        return $errors;
    }

    public function isValid(
        string $name,
        string $address,
        string $phone,
        ?Branch $existingBranch = null
    ): bool {
        return empty($this->validate($name, $address, $phone, $existingBranch));
    }
}