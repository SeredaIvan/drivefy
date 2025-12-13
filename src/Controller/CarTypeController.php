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
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/car-types')]
#[IsGranted('IS_AUTHENTICATED_FULLY')]
class CarTypeController extends AbstractController
{
    private const REQUIRED_FIELDS_FOR_CREATE = ['name'];
    private const ITEMS_PER_PAGE = 10;

    public function __construct(
        private CarTypeService $service,
        private RequestCheckerService $requestCheckerService,
        private EntityManagerInterface $entityManager
    ) {}

    #[Route('', methods: ['GET'])]
    public function list(Request $request): JsonResponse
    {
        $requestData = $request->query->all();

        $itemsPerPage = isset($requestData['itemsPerPage'])
            ? (int)$requestData['itemsPerPage']
            : self::ITEMS_PER_PAGE;

        $page = isset($requestData['page'])
            ? (int)$requestData['page']
            : 1;

        $data = $this->entityManager
            ->getRepository(CarType::class)
            ->getAllCarTypesByFilter($requestData, $itemsPerPage, $page);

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
    #[IsGranted('ROLE_EMPLOYEE')]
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
    #[IsGranted('ROLE_EMPLOYEE')]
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
    #[IsGranted('ROLE_EMPLOYEE')]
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
