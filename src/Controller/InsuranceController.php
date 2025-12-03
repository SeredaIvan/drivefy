<?php

namespace App\Controller;

use App\Entity\Insurance;
use App\Service\InsuranceService;
use App\Validator\InsuranceValidator;
use App\Repository\CarRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Response;


#[Route('/insurances')]
class InsuranceController extends AbstractController
{
    public function __construct(
        private InsuranceService $insuranceService,
        private InsuranceValidator $validator,
        private CarRepository $carRepository
    ) {}

    #[Route('', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $insurances = $this->insuranceService->getAllInsurances();

        return $this->json([
            'data' => array_map(fn(Insurance $insurance) => $this->serializeInsurance($insurance), $insurances)
        ]);
    }

    #[Route('/{id}', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $insurance = $this->insuranceService->getInsuranceById($id);

        if (!$insurance) {
            return $this->json(['error' => 'Страховку не знайдено'], Response::HTTP_NOT_FOUND);
        }

        return $this->json(['data' => $this->serializeInsurance($insurance)]);
    }

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true) ?? [];

        $errors = $this->validator->validate($data);
        if ($errors) {
            return $this->json(['errors' => $errors], Response::HTTP_BAD_REQUEST);
        }

        $car = $this->carRepository->find($data['car_id'] ?? 0);
        if (!$car) {
            return $this->json(['error' => 'Авто не знайдено'], Response::HTTP_BAD_REQUEST);
        }

        $insurance = $this->insuranceService->createInsurance(
            $car,
            $data['company_name'],
            $data['policy_number'],
            new \DateTime($data['expiry_date'])
        );

        return $this->json(['id' => $insurance->getId()], Response::HTTP_CREATED);
    }

    #[Route('/{id}', methods: ['PUT', 'PATCH'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $insurance = $this->insuranceService->getInsuranceById($id);

        if (!$insurance) {
            return $this->json(['error' => 'Страховку не знайдено'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true) ?? [];

        $errors = $this->validator->validate($data, $insurance);
        if ($errors) {
            return $this->json(['errors' => $errors], Response::HTTP_BAD_REQUEST);
        }

        $this->insuranceService->updateInsurance(
            $insurance,
            $data['company_name'] ?? null,
            $data['policy_number'] ?? null,
            isset($data['expiry_date']) ? new \DateTime($data['expiry_date']) : null
        );

        return $this->json(['id' => $insurance->getId()]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $insurance = $this->insuranceService->getInsuranceById($id);

        if (!$insurance) {
            return $this->json(['error' => 'Страховку не знайдено'], Response::HTTP_NOT_FOUND);
        }

        $this->insuranceService->deleteInsurance($insurance);

        return $this->json(null,Response::HTTP_NO_CONTENT);
    }

    private function serializeInsurance(Insurance $insurance): array
    {
        return [
            'id' => $insurance->getId(),
            'car_id' => $insurance->getCar()->getId(),
            'company_name' => $insurance->getCompanyName(),
            'policy_number' => $insurance->getPolicyNumber(),
            'expiry_date' => $insurance->getExpiryDate()?->format('Y-m-d')
        ];
    }
}
