<?php

namespace App\Service;

use App\Entity\Fine;
use App\Entity\Rent;
use Doctrine\ORM\EntityManagerInterface;

class FineService
{
    public function __construct(private readonly EntityManagerInterface $em) {}

    public function createFine(Rent $rent, string $description, string $amount): Fine
    {
        $fine = new Fine();
        $fine->setRent($rent)
            ->setDescription($description)
            ->setAmount($amount);

        $this->em->persist($fine);
        $this->em->flush();

        return $fine;
    }

    public function updateFine(Fine $fine, string $description, string $amount): Fine
    {
        $fine->setDescription($description)
            ->setAmount($amount);

        $this->em->flush();

        return $fine;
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
