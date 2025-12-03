<?php

namespace App\Validator;

use App\Entity\Insurance;

class InsuranceValidator
{
    public function validate(array $data, ?Insurance $existingInsurance = null): array
    {
        $errors = [];

        $companyName = $data['company_name'] ?? $existingInsurance?->getCompanyName() ?? '';
        $policyNumber = $data['policy_number'] ?? $existingInsurance?->getPolicyNumber() ?? '';
        $expiryDate = $data['expiry_date'] ?? $existingInsurance?->getExpiryDate()?->format('Y-m-d') ?? '';

        if (empty(trim($companyName))) {
            $errors['company_name'] = 'Назва компанії не може бути порожньою';
        } elseif (strlen($companyName) > 100) {
            $errors['company_name'] = 'Назва компанії не може бути довшою за 100 символів';
        }

        if (empty(trim($policyNumber))) {
            $errors['policy_number'] = 'Номер поліса не може бути порожнім';
        } elseif (strlen($policyNumber) > 100) {
            $errors['policy_number'] = 'Номер поліса не може бути довшим за 100 символів';
        }

        if (empty($expiryDate)) {
            $errors['expiry_date'] = 'Дата закінчення дії не може бути порожньою';
        } elseif (!\DateTime::createFromFormat('Y-m-d', $expiryDate)) {
            $errors['expiry_date'] = 'Невірний формат дати (повинно бути Y-m-d)';
        }

        return $errors;
    }
}
