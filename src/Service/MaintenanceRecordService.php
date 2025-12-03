<?php

namespace App\Service;

use App\Entity\MaintenanceRecord;
use App\Entity\Car;
use Doctrine\ORM\EntityManagerInterface;

class MaintenanceRecordService
{
    public function __construct(private readonly EntityManagerInterface $em) {}

    public function createMaintenanceRecord(Car $car, \DateTime $date, string $description, string $cost): MaintenanceRecord
    {
        $record = new MaintenanceRecord();
        $record->setCar($car);
        $record->setDate($date);
        $record->setDescription($description);
        $record->setCost($cost);

        $this->em->persist($record);
        $this->em->flush();

        return $record;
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
