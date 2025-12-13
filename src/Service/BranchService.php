<?php

namespace App\Service;

use App\Entity\Branch;
use App\Repository\BranchRepository;
use Doctrine\ORM\EntityManagerInterface;

class BranchService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private BranchRepository $branchRepository,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function createBranch(
        string $name,
        string $address,
        string $phone,
    ): Branch {
        $branch = $this->createBranchObject($name, $address, $phone);
        
        $this->requestCheckerService->validateRequestDataByConstraints($branch);
        
        $this->entityManager->persist($branch);

        return $branch;
    }

    private function createBranchObject(
        string $name,
        string $address,
        string $phone
    ): Branch {
        $branch = new Branch();
        $branch->setName($name)
            ->setAddress($address)
            ->setPhone($phone);

        return $branch;
    }

    public function updateBranch(Branch $branch, array $data): void
    {
        foreach ($data as $key => $value) {
            $method = 'set' . ucfirst(strtolower($key));
            if (!method_exists($branch, $method)) {
                continue;
            }
            $branch->$method($value);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($branch);
    }

    public function deleteBranch(Branch $branch): void
    {
        if ($branch->getEmployees()->count() > 0) {
            throw new \RuntimeException('Неможливо видалити філію, яка має співробітників');
        }

        $this->entityManager->remove($branch);
        $this->entityManager->flush();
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
