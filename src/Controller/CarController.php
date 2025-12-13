<?php

namespace App\Controller;

use App\Entity\CarType;
use App\Entity\Branch;
use App\Enum\CarStatus;
use App\Service\CarService;
use App\Service\RequestCheckerService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/cars')]
#[IsGranted('IS_AUTHENTICATED_FULLY')]
class CarController extends AbstractController
{
    private const ITEMS_PER_PAGE = 10;

    public function __construct(
        private CarService $carService,
        private RequestCheckerService $requestCheckerService,
        private EntityManagerInterface $entityManager
    ) {}

    #[Route('', methods: ['GET'])]
    public function index(Request $request): JsonResponse
    {
        $requestData = $request->query->all();

        $itemsPerPage = isset($requestData['itemsPerPage'])
            ? (int)$requestData['itemsPerPage']
            : self::ITEMS_PER_PAGE;

        $page = isset($requestData['page'])
            ? (int)$requestData['page']
            : 1;

        $data = $this->entityManager
            ->getRepository(\App\Entity\Car::class)
            ->getAllCarsByFilter($requestData, $itemsPerPage, $page);

        return new JsonResponse($data);
    }

    #[Route('/{id}', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $car = $this->carService->getCarById($id);
        if (!$car) {
            return $this->json(['error' => 'Автомобіль не знайдено'], Response::HTTP_NOT_FOUND);
        }
        return $this->json(['data' => $this->serializeCar($car)]);
    }

    #[Route('', methods: ['POST'])]
    #[IsGranted('ROLE_EMPLOYEE')]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $this->requestCheckerService->check($data, ['brand', 'model', 'year', 'licensePlate', 'typeId', 'branchId', 'dailyPrice']);

        $type = $this->entityManager->getRepository(CarType::class)->find($data['typeId']);
        if (!$type) {
            return $this->json(['error' => 'Тип автомобіля не знайдено'], Response::HTTP_BAD_REQUEST);
        }
        $branch = $this->entityManager->getRepository(Branch::class)->find($data['branchId']);
        if (!$branch) {
            return $this->json(['error' => 'Філію не знайдено'], Response::HTTP_BAD_REQUEST);
        }
        $status = isset($data['status']) ? CarStatus::from($data['status']) : CarStatus::AVAILABLE;

        $car = $this->carService->createCar(
            $data['brand'],
            $data['model'],
            $data['year'],
            $data['licensePlate'],
            $type,
            $branch,
            $data['dailyPrice'],
            $status
        );
        $this->entityManager->flush();

        return $this->json(['id' => $car->getId()], Response::HTTP_CREATED);
    }

    #[Route('/{id}', methods: ['PUT', 'PATCH'])]
    #[IsGranted('ROLE_EMPLOYEE')]
    public function update(int $id, Request $request): JsonResponse
    {
        $car = $this->carService->getCarById($id);
        if (!$car) {
            return $this->json(['error' => 'Автомобіль не знайдено'], Response::HTTP_NOT_FOUND);
        }
        $data = json_decode($request->getContent(), true);

        if (isset($data['typeId'])) {
            $type = $this->entityManager->getRepository(CarType::class)->find($data['typeId']);
            if ($type) $data['type'] = $type;
            unset($data['typeId']);
        }
        if (isset($data['branchId'])) {
            $branch = $this->entityManager->getRepository(Branch::class)->find($data['branchId']);
            if ($branch) $data['branch'] = $branch;
            unset($data['branchId']);
        }
        if (isset($data['status'])) {
            $data['status'] = CarStatus::from($data['status']);
        }

        $this->carService->updateCar($car, $data);
        $this->entityManager->flush();

        return $this->json(['id' => $car->getId()]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    #[IsGranted('ROLE_EMPLOYEE')]
    public function delete(int $id): JsonResponse
    {
        $car = $this->carService->getCarById($id);
        if (!$car) {
            return $this->json(['error' => 'Автомобіль не знайдено'], Response::HTTP_NOT_FOUND);
        }
        $this->carService->deleteCar($car);
        return $this->json(null, Response::HTTP_NO_CONTENT);
    }

    private function serializeCar($car): array
    {
        return [
            'id' => $car->getId(),
            'brand' => $car->getBrand(),
            'model' => $car->getModel(),
            'year' => $car->getYear(),
            'licensePlate' => $car->getLicensePlate(),
            'status' => $car->getStatus()->value,
            'dailyPrice' => $car->getDailyPrice(),
            'type' => [
                'id' => $car->getType()->getId(),
                'name' => $car->getType()->getName()
            ],
            'branch' => [
                'id' => $car->getBranch()->getId(),
                'name' => $car->getBranch()->getName(),
                'address' => $car->getBranch()->getAddress(),
            ]
        ];
    }
}
