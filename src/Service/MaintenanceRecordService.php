<?php

namespace App\Service;

use App\Entity\MaintenanceRecord;
use App\Entity\Car;
use Doctrine\ORM\EntityManagerInterface;

class MaintenanceRecordService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function createMaintenanceRecord(
        Car $car,
        \DateTime $date,
        string $description,
        string $cost
    ): MaintenanceRecord {
        $record = $this->createMaintenanceRecordObject($car, $date, $description, $cost);
        
        $this->requestCheckerService->validateRequestDataByConstraints($record);
        
        $this->em->persist($record);

        return $record;
    }

    private function createMaintenanceRecordObject(
        Car $car,
        \DateTime $date,
        string $description,
        string $cost
    ): MaintenanceRecord {
        $record = new MaintenanceRecord();
        $record->setCar($car);
        $record->setDate($date);
        $record->setDescription($description);
        $record->setCost($cost);

        return $record;
    }

    public function updateMaintenanceRecord(MaintenanceRecord $record, array $data): void
    {
        foreach ($data as $key => $value) {
            $method = 'set' . ucfirst(strtolower($key));
            if (!method_exists($record, $method)) {
                continue;
            }
            $record->$method($value);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($record);
    }

    public function getAllRecords(): array
    {
        return $this->em->getRepository(MaintenanceRecord::class)->findAll();
    }

    public function getRecordById(int $id): ?MaintenanceRecord
    {
        return $this->em->getRepository(MaintenanceRecord::class)->find($id);
    }

    public function deleteRecord(MaintenanceRecord $record): void
    {
        $this->em->remove($record);
        $this->em->flush();
    }
}
