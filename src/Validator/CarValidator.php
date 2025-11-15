<?php

namespace App\Validator;

use App\Entity\Car;
use App\Repository\CarRepository;

class CarValidator
{
    public function __construct(
        private CarRepository $carRepository
    ) {
    }

    public function validate(
        string $brand,
        string $model,
        int $year,
        string $licensePlate,
        string $dailyPrice,
        ?Car $existingCar = null
    ): array {
        $errors = [];

        if (empty(trim($brand))) {
            $errors['brand'] = 'Бренд не може бути порожнім';
        } elseif (strlen($brand) > 50) {
            $errors['brand'] = 'Бренд не може бути довшим за 50 символів';
        }

        if (empty(trim($model))) {
            $errors['model'] = 'Модель не може бути порожньою';
        } elseif (strlen($model) > 50) {
            $errors['model'] = 'Модель не може бути довшою за 50 символів';
        }

        $currentYear = (int) date('Y');
        if ($year < 1900 || $year > $currentYear + 1) {
            $errors['year'] = "Рік має бути між 1900 та " . ($currentYear + 1);
        }

        if (empty(trim($licensePlate))) {
            $errors['licensePlate'] = 'Номерний знак не може бути порожнім';
        } elseif (strlen($licensePlate) > 20) {
            $errors['licensePlate'] = 'Номерний знак не може бути довшим за 20 символів';
        } else {
            $existingCarWithPlate = $this->carRepository->findOneBy(['licensePlate' => $licensePlate]);
            if ($existingCarWithPlate && (!$existingCar || $existingCarWithPlate->getId() !== $existingCar->getId())) {
                $errors['licensePlate'] = 'Автомобіль з таким номерним знаком вже існує';
            }
        }

        if (!is_numeric($dailyPrice) || (float) $dailyPrice <= 0) {
            $errors['dailyPrice'] = 'Ціна за день має бути додатним числом';
        } elseif ((float) $dailyPrice > 99999999.99) {
            $errors['dailyPrice'] = 'Ціна за день занадто велика';
        }

        return $errors;
    }

    public function isValid(
        string $brand,
        string $model,
        int $year,
        string $licensePlate,
        string $dailyPrice,
        ?Car $existingCar = null
    ): bool {
        return empty($this->validate($brand, $model, $year, $licensePlate, $dailyPrice, $existingCar));
    }
}
