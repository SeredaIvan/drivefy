<?php

namespace App\Controller;

use App\Entity\Branch;
use App\Service\BranchService;
use App\Service\RequestCheckerService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/branches')]
class BranchController extends AbstractController
{
    private const REQUIRED_FIELDS_FOR_CREATE = ['name', 'address', 'phone'];

    public function __construct(
        private BranchService $branchService,
        private RequestCheckerService $requestCheckerService,
        private EntityManagerInterface $entityManager
    ) {
    }

    #[Route('', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $branches = $this->branchService->getAllBranches();

        return $this->json([
            'data' => array_map(fn($branch) => $this->serializeBranch($branch), $branches)
        ]);
    }

    #[Route('/{id}', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $branch = $this->branchService->getBranchById($id);

        if (!$branch) {
            return $this->json(['error' => 'Філію не знайдено'], Response::HTTP_NOT_FOUND);
        }

        return $this->json(['data' => $this->serializeBranch($branch)]);
    }

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $requestData = json_decode($request->getContent(), true);
        $this->requestCheckerService->check($requestData, self::REQUIRED_FIELDS_FOR_CREATE);

        $branch = $this->branchService->createBranch(
            $requestData['name'],
            $requestData['address'],
            $requestData['phone']
        );
        $this->entityManager->flush();

        return $this->json(
            ['id' => $branch->getId()],
            Response::HTTP_CREATED
        );
    }

    #[Route('/{id}', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $branch = $this->branchService->getBranchById($id);

        if (!$branch) {
            return $this->json(['error' => 'Філію не знайдено'], Response::HTTP_NOT_FOUND);
        }

        $requestData = json_decode($request->getContent(), true);

        $this->branchService->updateBranch($branch, $requestData);
        $this->entityManager->flush();

        return $this->json(['id' => $branch->getId()]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $branch = $this->branchService->getBranchById($id);

        if (!$branch) {
            return $this->json(['error' => 'Філію не знайдено'], Response::HTTP_NOT_FOUND);
        }

        try {
            $this->branchService->deleteBranch($branch);
        } catch (\RuntimeException $e) {
            return $this->json(['error' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }

    private function serializeBranch(Branch $branch): array
    {
        return [
            'id' => $branch->getId(),
            'name' => $branch->getName(),
            'address' => $branch->getAddress()
        ];
    }
}