<?php

namespace App\Controller;

use App\Service\BranchService;
use App\Validator\BranchValidator;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/branches')]
class BranchController extends AbstractController
{
    public function __construct(
        private BranchService $branchService,
        private BranchValidator $branchValidator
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
        $data = json_decode($request->getContent(), true);

        $errors = $this->branchValidator->validate(
            $data['name'] ?? '',
            $data['address'] ?? '',
            $data['phone'] ?? ''
        );

        if (!empty($errors)) {
            return $this->json(['errors' => $errors], Response::HTTP_BAD_REQUEST);
        }

        $branch = $this->branchService->createBranch(
            $data['name'],
            $data['address'],
            $data['phone']
        );

        return $this->json(
            ['data' => $this->serializeBranch($branch)],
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

        $data = json_decode($request->getContent(), true);

        $errors = $this->branchValidator->validate(
            $data['name'] ?? $branch->getName(),
            $data['address'] ?? $branch->getAddress(),
            $data['phone'] ?? $branch->getPhone(),
            $branch
        );

        if (!empty($errors)) {
            return $this->json(['errors' => $errors], Response::HTTP_BAD_REQUEST);
        }

        $branch = $this->branchService->updateBranch(
            $branch,
            $data['name'] ?? null,
            $data['address'] ?? null,
            $data['phone'] ?? null
        );

        return $this->json(['data' => $this->serializeBranch($branch)]);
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

    private function serializeBranch($branch): array
    {
        return [
            'id' => $branch->getId(),
            'name' => $branch->getName(),
            'address' => $branch->getAddress(),
            'phone' => $branch->getPhone()
        ];
    }
}