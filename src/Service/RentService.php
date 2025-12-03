<?php

namespace App\Service;

use App\Entity\Rent;
use App\Entity\Client;
use App\Entity\Car;
use App\Entity\Employee;
use App\Enum\RentStatus;
use Doctrine\ORM\EntityManagerInterface;

class RentService
{
    public function __construct(private readonly EntityManagerInterface $em) {}

    public function createRent(
        Client $client,
        Car $car,
        Employee $employee,
        \DateTime $start,
        \DateTime $end,
        string $totalAmount,
        RentStatus $status
    ): Rent {
        $rent = new Rent();
        $rent->setClient($client);
        $rent->setCar($car);
        $rent->setEmployee($employee);
        $rent->setStartDate($start);
        $rent->setEndDate($end);
        $rent->setTotalAmount($totalAmount);
        $rent->setStatus($status);

        $this->em->persist($rent);
        $this->em->flush();

        return $rent;
    }

    public function getAllRents(): array
    {
        return $this->em->getRepository(Rent::class)->findAll();
    }

    public function getRentById(int $id): ?Rent
    {
        return $this->em->getRepository(Rent::class)->find($id);
    }

    public function deleteRent(Rent $rent): void
    {
        if ($rent->getFines()->count() > 0) {
            throw new \RuntimeException("Cannot delete rent with fines");
        }
        if ($rent->getPayment() !== null) {
            throw new \RuntimeException("Cannot delete rent with a payment");
        }

        $this->em->remove($rent);
        $this->em->flush();
    }
}
