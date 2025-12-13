<?php

namespace App\Service;

use App\Entity\Fine;
use App\Entity\Rent;
use Doctrine\ORM\EntityManagerInterface;

class FineService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function createFine(Rent $rent, string $description, string $amount): Fine
    {
        $fine = $this->createFineObject($rent, $description, $amount);
        
        $this->requestCheckerService->validateRequestDataByConstraints($fine);
        
        $this->em->persist($fine);

        return $fine;
    }

    private function createFineObject(Rent $rent, string $description, string $amount): Fine
    {
        $fine = new Fine();
        $fine->setRent($rent)
            ->setDescription($description)
            ->setAmount($amount);

        return $fine;
    }

    public function updateFine(Fine $fine, array $data): void
    {
        foreach ($data as $key => $value) {
            $method = 'set' . ucfirst(strtolower($key));
            if (!method_exists($fine, $method)) {
                continue;
            }
            $fine->$method($value);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($fine);
    }

    public function deleteFine(Fine $fine): void
    {
        $this->em->remove($fine);
        $this->em->flush();
    }

    public function getAllFines(): array
    {
        return $this->em->getRepository(Fine::class)->findAll();
    }

    public function getFineById(int $id): ?Fine
    {
        return $this->em->getRepository(Fine::class)->find($id);
    }
}
