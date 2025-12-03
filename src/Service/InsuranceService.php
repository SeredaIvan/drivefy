<?php

namespace App\Service;

use App\Entity\Insurance;
use App\Entity\Car;
use App\Repository\InsuranceRepository;
use Doctrine\ORM\EntityManagerInterface;

class InsuranceService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private InsuranceRepository $insuranceRepository
    ) {}

    public function createInsurance(
        Car $car,
        string $companyName,
        string $policyNumber,
        \DateTime $expiryDate
    ): Insurance {
        $insurance = new Insurance();
        $insurance->setCar($car)
            ->setCompanyName($companyName)
            ->setPolicyNumber($policyNumber)
            ->setExpiryDate($expiryDate);

        $this->entityManager->persist($insurance);
        $this->entityManager->flush();

        return $insurance;
    }

    public function updateInsurance(
        Insurance $insurance,
        ?string $companyName = null,
        ?string $policyNumber = null,
        ?\DateTime $expiryDate = null
    ): Insurance {
        if ($companyName !== null) {
            $insurance->setCompanyName($companyName);
        }
        if ($policyNumber !== null) {
            $insurance->setPolicyNumber($policyNumber);
        }
        if ($expiryDate !== null) {
            $insurance->setExpiryDate($expiryDate);
        }

        $this->entityManager->flush();

        return $insurance;
    }

    public function deleteInsurance(Insurance $insurance): void
    {
        $this->entityManager->remove($insurance);
        $this->entityManager->flush();
    }

    public function getInsuranceById(int $id): ?Insurance
    {
        return $this->insuranceRepository->find($id);
    }

    public function getAllInsurances(): array
    {
        return $this->insuranceRepository->findAll();
    }
}
