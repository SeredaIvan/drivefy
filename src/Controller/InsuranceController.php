<?php

namespace App\Controller;

use App\Entity\Insurance;
use App\Service\InsuranceService;
use App\Service\RequestCheckerService;
use App\Repository\CarRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\HttpFoundation\Response;


#[Route('/insurances')]
#[IsGranted('ROLE_EMPLOYEE')]
class InsuranceController extends AbstractController
{
    private const REQUIRED_FIELDS_FOR_CREATE = ['car_id', 'company_name', 'policy_number', 'expiry_date'];

    public function __construct(
        private InsuranceService $insuranceService,
        private RequestCheckerService $requestCheckerService,
        private CarRepository $carRepository,
        private EntityManagerInterface $em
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
        $this->requestCheckerService->check($data, self::REQUIRED_FIELDS_FOR_CREATE);

        $car = $this->carRepository->find($data['car_id']);
        if (!$car) {
            return $this->json(['error' => 'Авто не знайдено'], Response::HTTP_BAD_REQUEST);
        }

        $insurance = $this->insuranceService->createInsurance(
            $car,
            $data['company_name'],
            $data['policy_number'],
            new \DateTime($data['expiry_date'])
        );
        $this->em->flush();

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

        if (isset($data['expiry_date'])) {
            $data['expiryDate'] = new \DateTime($data['expiry_date']);
            unset($data['expiry_date']);
        }

        $this->insuranceService->updateInsurance($insurance, $data);
        $this->em->flush();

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
