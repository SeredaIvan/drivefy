<?php

namespace App\Service;

use App\Entity\Car;
use App\Entity\Branch;
use App\Entity\CarType;
use App\Enum\CarStatus;
use App\Repository\CarRepository;
use Doctrine\ORM\EntityManagerInterface;

class CarService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private CarRepository $carRepository
    ) {
    }

    public function createCar(
        string $brand,
        string $model,
        int $year,
        string $licensePlate,
        CarType $type,
        Branch $branch,
        string $dailyPrice,
        CarStatus $status = CarStatus::AVAILABLE
    ): Car {
        $car = new Car();
        $car->setBrand($brand)
            ->setModel($model)
            ->setYear($year)
            ->setLicensePlate($licensePlate)
            ->setType($type)
            ->setBranch($branch)
            ->setDailyPrice($dailyPrice)
            ->setStatus($status);

        $this->entityManager->persist($car);
        $this->entityManager->flush();

        return $car;
    }

    public function updateCar(
        Car $car,
        ?string $brand = null,
        ?string $model = null,
        ?int $year = null,
        ?string $licensePlate = null,
        ?CarType $type = null,
        ?Branch $branch = null,
        ?string $dailyPrice = null,
        ?CarStatus $status = null
    ): Car {
        if ($brand !== null) {
            $car->setBrand($brand);
        }
        if ($model !== null) {
            $car->setModel($model);
        }
        if ($year !== null) {
            $car->setYear($year);
        }
        if ($licensePlate !== null) {
            $car->setLicensePlate($licensePlate);
        }
        if ($type !== null) {
            $car->setType($type);
        }
        if ($branch !== null) {
            $car->setBranch($branch);
        }
        if ($dailyPrice !== null) {
            $car->setDailyPrice($dailyPrice);
        }
        if ($status !== null) {
            $car->setStatus($status);
        }

        $this->entityManager->flush();

        return $car;
    }

    public function deleteCar(Car $car): void
    {
        $this->entityManager->remove($car);
        $this->entityManager->flush();
    }

    public function getCarById(int $id): ?Car
    {
        return $this->carRepository->find($id);
    }

    public function getAllCars(): array
    {
        return $this->carRepository->findAll();
    }

    public function changeStatus(Car $car, CarStatus $status): Car
    {
        $car->setStatus($status);
        $this->entityManager->flush();

        return $car;
    }

    public function rentCar(Car $car): Car
    {
        if ($car->getStatus() !== CarStatus::AVAILABLE) {
            throw new \RuntimeException('Автомобіль недоступний для оренди');
        }

        return $this->changeStatus($car, CarStatus::RENTED);
    }

    public function returnCar(Car $car): Car
    {
        if ($car->getStatus() !== CarStatus::RENTED) {
            throw new \RuntimeException('Автомобіль не знаходиться в оренді');
        }

        return $this->changeStatus($car, CarStatus::AVAILABLE);
    }

    public function sendToMaintenance(Car $car): Car
    {
        return $this->changeStatus($car, CarStatus::MAINTENANCE);
    }

    public function returnFromMaintenance(Car $car): Car
    {
        if ($car->getStatus() !== CarStatus::MAINTENANCE) {
            throw new \RuntimeException('Автомобіль не знаходиться на обслуговуванні');
        }

        return $this->changeStatus($car, CarStatus::AVAILABLE);
    }
}