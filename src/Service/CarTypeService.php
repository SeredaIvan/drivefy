<?php

namespace App\Service;

use App\Entity\CarType;
use App\Repository\CarTypeRepository;
use Doctrine\ORM\EntityManagerInterface;

class CarTypeService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private CarTypeRepository $carTypeRepository
    ) {}

    public function createCarType(string $name): CarType
    {
        $type = new CarType();
        $type->setName($name);

        $this->entityManager->persist($type);
        $this->entityManager->flush();

        return $type;
    }

    public function updateCarType(CarType $type, string $name): CarType
    {
        $type->setName($name);
        $this->entityManager->flush();
        return $type;
    }

    public function deleteCarType(CarType $type): void
    {
        if ($type->getCars()->count() > 0) {
            throw new \RuntimeException('Неможливо видалити тип авто, який має машини');
        }

        $this->entityManager->remove($type);
        $this->entityManager->flush();
    }

    public function getById(int $id): ?CarType
    {
        return $this->carTypeRepository->find($id);
    }

    public function getAll(): array
    {
        return $this->carTypeRepository->findAll();
    }
}
