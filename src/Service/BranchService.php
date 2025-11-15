<?php

namespace App\Service;

use App\Entity\Branch;
use App\Repository\BranchRepository;
use Doctrine\ORM\EntityManagerInterface;

class BranchService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private BranchRepository $branchRepository
    ) {
    }

    public function createBranch(
        string $name,
        string $address,
        string $phone
    ): Branch {
        $branch = new Branch();
        $branch->setName($name)
            ->setAddress($address)
            ->setPhone($phone);

        $this->entityManager->persist($branch);
        $this->entityManager->flush();

        return $branch;
    }

    public function updateBranch(
        Branch $branch,
        ?string $name = null,
        ?string $address = null,
        ?string $phone = null
    ): Branch {
        if ($name !== null) {
            $branch->setName($name);
        }
        if ($address !== null) {
            $branch->setAddress($address);
        }
        if ($phone !== null) {
            $branch->setPhone($phone);
        }

        $this->entityManager->flush();

        return $branch;
    }

    public function deleteBranch(Branch $branch): void
    {
        if ($branch->getEmployees()->count() > 0) {
            throw new \RuntimeException('Неможливо видалити філію, яка має співробітників');
        }

        try {
            $this->entityManager->remove($branch);
            $this->entityManager->flush();
        } catch (\Doctrine\DBAL\Exception\ForeignKeyConstraintViolationException $e) {
            throw new \RuntimeException('Неможливо видалити філію, до неї прив\'язані інші записи');
        }
    }

    public function getBranchById(int $id): ?Branch
    {
        return $this->branchRepository->find($id);
    }

    public function getAllBranches(): array
    {
        return $this->branchRepository->findAll();
    }
}