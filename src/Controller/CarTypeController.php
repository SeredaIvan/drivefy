<?php

namespace App\Controller;

use App\Entity\CarType;
use App\Service\CarTypeService;
use App\Validator\CarTypeValidator;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/car-types')]
class CarTypeController extends AbstractController
{
    public function __construct(
        private CarTypeService $service,
        private CarTypeValidator $validator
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
        $data = json_decode($request->getContent(), true) ?? [];
        $name = $data['name'] ?? '';

        $errors = $this->validator->validate($name);
        if ($errors) {
            return new JsonResponse(['errors' => $errors], 400);
        }

        $type = $this->service->createCarType($name);

        return new JsonResponse([
            'id' => $type->getId(),
            'name' => $type->getName()
        ], 201);
    }

    #[Route('/{id}', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $type = $this->service->getById($id);

        if (!$type) {
            return new JsonResponse(['error' => 'Тип не знайдено'], 404);
        }

        $data = json_decode($request->getContent(), true) ?? [];
        $name = $data['name'] ?? $type->getName();

        $errors = $this->validator->validate($name, $type);
        if ($errors) {
            return new JsonResponse(['errors' => $errors], 400);
        }

        $updated = $this->service->updateCarType($type, $name);

        return new JsonResponse([
            'id' => $updated->getId(),
            'name' => $updated->getName()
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
