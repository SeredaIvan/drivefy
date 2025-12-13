<?php

namespace App\Service;

use App\Entity\CarType;
use App\Repository\CarTypeRepository;
use Doctrine\ORM\EntityManagerInterface;

class CarTypeService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private CarTypeRepository $carTypeRepository,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function createCarType(string $name): CarType
    {
        $type = $this->createCarTypeObject($name);
        
        $this->requestCheckerService->validateRequestDataByConstraints($type);
        
        $this->entityManager->persist($type);

        return $type;
    }

    private function createCarTypeObject(string $name): CarType
    {
        $type = new CarType();
        $type->setName($name);

        return $type;
    }

    public function updateCarType(CarType $type, array $data): void
    {
        foreach ($data as $key => $value) {
            $method = 'set' . ucfirst(strtolower($key));
            if (!method_exists($type, $method)) {
                continue;
            }
            $type->$method($value);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($type);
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
