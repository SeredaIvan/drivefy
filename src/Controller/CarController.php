<?php

namespace App\Controller;

use App\Entity\CarType;
use App\Entity\Branch;
use App\Enum\CarStatus;
use App\Service\CarService;
use App\Validator\CarValidator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/cars')]
class CarController extends AbstractController
{
    public function __construct(
        private CarService $carService,
        private CarValidator $carValidator,
        private EntityManagerInterface $entityManager
    ) {
    }

    #[Route('', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $cars = $this->carService->getAllCars();

        return $this->json([
            'data' => array_map(fn($car) => $this->serializeCar($car), $cars)
        ]);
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
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        $errors = $this->carValidator->validate(
            $data['brand'] ?? '',
            $data['model'] ?? '',
            $data['year'] ?? 0,
            $data['licensePlate'] ?? '',
            $data['dailyPrice'] ?? ''
        );

        if (!empty($errors)) {
            return $this->json(['errors' => $errors], Response::HTTP_BAD_REQUEST);
        }

        $type = $this->entityManager->getRepository(CarType::class)->find($data['typeId'] ?? 0);
        if (!$type) {
            return $this->json(['error' => 'Тип автомобіля не знайдено'], Response::HTTP_BAD_REQUEST);
        }

        $branch = $this->entityManager->getRepository(Branch::class)->find($data['branchId'] ?? 0);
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

        return $this->json(
            ['data' => $this->serializeCar($car)],
            Response::HTTP_CREATED
        );
    }

    #[Route('/{id}', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $car = $this->carService->getCarById($id);

        if (!$car) {
            return $this->json(['error' => 'Автомобіль не знайдено'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true);

        $errors = $this->carValidator->validate(
            $data['brand'] ?? $car->getBrand(),
            $data['model'] ?? $car->getModel(),
            $data['year'] ?? $car->getYear(),
            $data['licensePlate'] ?? $car->getLicensePlate(),
            $data['dailyPrice'] ?? $car->getDailyPrice(),
            $car
        );

        if (!empty($errors)) {
            return $this->json(['errors' => $errors], Response::HTTP_BAD_REQUEST);
        }

        $type = null;
        if (isset($data['typeId'])) {
            $type = $this->entityManager->getRepository(CarType::class)->find($data['typeId']);
            if (!$type) {
                return $this->json(['error' => 'Тип автомобіля не знайдено'], Response::HTTP_BAD_REQUEST);
            }
        }

        $branch = null;
        if (isset($data['branchId'])) {
            $branch = $this->entityManager->getRepository(Branch::class)->find($data['branchId']);
            if (!$branch) {
                return $this->json(['error' => 'Філію не знайдено'], Response::HTTP_BAD_REQUEST);
            }
        }

        $status = isset($data['status']) ? CarStatus::from($data['status']) : null;

        $car = $this->carService->updateCar(
            $car,
            $data['brand'] ?? null,
            $data['model'] ?? null,
            $data['year'] ?? null,
            $data['licensePlate'] ?? null,
            $type,
            $branch,
            $data['dailyPrice'] ?? null,
            $status
        );

        return $this->json(['data' => $this->serializeCar($car)]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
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
                'name' => $car->getBranch()->getName()
            ]
        ];
    }
}