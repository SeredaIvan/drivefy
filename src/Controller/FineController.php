<?php

namespace App\Controller;

use App\Entity\Fine;
use App\Entity\Rent;
use App\Service\FineService;
use App\Validator\FineValidator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Response;

#[Route('/fines')]
class FineController extends AbstractController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly FineService $fineService,
        private readonly FineValidator $fineValidator
    ) {}

    #[Route('', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $fines = $this->fineService->getAllFines();
        return $this->json(array_map(fn($fine) => $this->serializeFine($fine), $fines));
    }

    #[Route('/{id}', methods: ['GET'])]
    public function get(int $id): JsonResponse
    {
        $fine = $this->fineService->getFineById($id);

        if (!$fine) {
            return $this->json(['error' => 'Fine not found'], 404);
        }

        return $this->json($this->serializeFine($fine));
    }

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $errors = $this->fineValidator->validate($data);

        if ($errors) {
            return $this->json(['errors' => $errors], 400);
        }

        $rent = $this->em->getRepository(Rent::class)->find($data['rent_id']);
        if (!$rent) {
            return $this->json(['errors' => ['Rent not found']], 404);
        }

        $fine = $this->fineService->createFine(
            $rent,
            $data['description'],
            $data['amount']
        );

        return $this->json(['id' => $fine->getId()], 201);
    }

    #[Route('/{id}', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $fine = $this->fineService->getFineById($id);

        if (!$fine) {
            return $this->json(['error' => 'Fine not found'], 404);
        }

        $data = json_decode($request->getContent(), true);
        $errors = $this->fineValidator->validate($data);

        if ($errors) {
            return $this->json(['errors' => $errors], 400);
        }

        $this->fineService->updateFine($fine, $data['description'], $data['amount']);

        return $this->json(['id' => $fine->getId()]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $fine = $this->fineService->getFineById($id);

        if (!$fine) {
            return $this->json(['error' => 'Fine not found'], 404);
        }

        $this->fineService->deleteFine($fine);

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }

    private function serializeFine(Fine $fine): array
    {
        return [
            'id' => $fine->getId(),
            'rent_id' => $fine->getRent()?->getId(),
            'description' => $fine->getDescription(),
            'amount' => $fine->getAmount(),
        ];
    }
}
