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
        private InsuranceRepository $insuranceRepository,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function createInsurance(
        Car $car,
        string $companyName,
        string $policyNumber,
        \DateTime $expiryDate
    ): Insurance {
        $insurance = $this->createInsuranceObject($car, $companyName, $policyNumber, $expiryDate);
        
        $this->requestCheckerService->validateRequestDataByConstraints($insurance);
        
        $this->entityManager->persist($insurance);

        return $insurance;
    }

    private function createInsuranceObject(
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

        return $insurance;
    }

    public function updateInsurance(Insurance $insurance, array $data): void
    {
        foreach ($data as $key => $value) {
            $method = 'set' . ucfirst(strtolower($key));
            if (!method_exists($insurance, $method)) {
                continue;
            }
            $insurance->$method($value);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($insurance);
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
