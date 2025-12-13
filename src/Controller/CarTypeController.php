<?php

namespace App\Controller;

use App\Entity\CarType;
use App\Service\CarTypeService;
use App\Service\RequestCheckerService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/car-types')]
class CarTypeController extends AbstractController
{
    private const REQUIRED_FIELDS_FOR_CREATE = ['name'];

    public function __construct(
        private CarTypeService $service,
        private RequestCheckerService $requestCheckerService,
        private EntityManagerInterface $entityManager
    ) {}

    #[Route('', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $types = $this->service->getAll();

        $data = array_map(fn(CarType $t) => [
            'id' => $t->getId(),
            'name' => $t->getName()
        ], $types);

        return new JsonResponse($data);
    }

    #[Route('/{id}', methods: ['GET'])]
    public function get(int $id): JsonResponse
    {
        $type = $this->service->getById($id);

        if (!$type) {
            return new JsonResponse(['error' => 'Тип не знайдено'], 404);
        }

        return new JsonResponse([
            'id' => $type->getId(),
            'name' => $type->getName()
        ]);
    }

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $requestData = json_decode($request->getContent(), true) ?? [];
        $this->requestCheckerService->check($requestData, self::REQUIRED_FIELDS_FOR_CREATE);

        $type = $this->service->createCarType($requestData['name']);
        $this->entityManager->flush();

        return new JsonResponse([
            'id' => $type->getId(),
            'name' => $type->getName()
        ], Response::HTTP_CREATED);
    }

    #[Route('/{id}', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $type = $this->service->getById($id);

        if (!$type) {
            return new JsonResponse(['error' => 'Тип не знайдено'], 404);
        }

        $requestData = json_decode($request->getContent(), true) ?? [];

        $this->service->updateCarType($type, $requestData);
        $this->entityManager->flush();

        return new JsonResponse([
            'id' => $type->getId(),
            'name' => $type->getName()
        ]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $type = $this->service->getById($id);

        if (!$type) {
            return new JsonResponse(['error' => 'Тип не знайдено'], 404);
        }

        try {
            $this->service->deleteCarType($type);
        } catch (\RuntimeException $e) {
            return new JsonResponse(['error' => $e->getMessage()], 400);
        }

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }
}
