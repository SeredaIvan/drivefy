<?php

namespace App\Controller;

use App\Entity\Fine;
use App\Entity\Rent;
use App\Service\FineService;
use App\Service\RequestCheckerService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\HttpFoundation\Response;

#[Route('/fines')]
#[IsGranted('ROLE_EMPLOYEE')]
class FineController extends AbstractController
{
    private const REQUIRED_FIELDS_FOR_CREATE = ['rent_id', 'description', 'amount'];

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly FineService $fineService,
        private readonly RequestCheckerService $requestCheckerService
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
        $this->requestCheckerService->check($data, self::REQUIRED_FIELDS_FOR_CREATE);

        $rent = $this->em->getRepository(Rent::class)->find($data['rent_id']);
        if (!$rent) {
            return $this->json(['errors' => ['Rent not found']], 404);
        }

        $fine = $this->fineService->createFine(
            $rent,
            $data['description'],
            $data['amount']
        );
        $this->em->flush();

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

        $this->fineService->updateFine($fine, $data);
        $this->em->flush();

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
