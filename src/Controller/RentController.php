<?php

namespace App\Controller;

use App\Entity\Client;
use App\Entity\Car;
use App\Entity\Employee;
use App\Entity\Rent;
use App\Service\RentService;
use App\Service\RequestCheckerService;
use App\Enum\RentStatus;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

#[Route('/rents')]
#[IsGranted('IS_AUTHENTICATED_FULLY')]
class RentController extends AbstractController
{
    public function __construct(
        private readonly RentService $rentService,
        private readonly RequestCheckerService $requestCheckerService,
        private readonly EntityManagerInterface $em
    ) {}

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $this->requestCheckerService->check($data, ['client_id', 'car_id', 'employee_id', 'start_date', 'end_date', 'total_amount', 'status']);

        $client = $this->em->getRepository(Client::class)->find($data['client_id']);
        if (!$client) {
            return $this->json(['errors' => ['Client not found']], 404);
        }

        $car = $this->em->getRepository(Car::class)->find($data['car_id']);
        if (!$car) {
            return $this->json(['errors' => ['Car not found']], 404);
        }

        $employee = $this->em->getRepository(Employee::class)->find($data['employee_id']);
        if (!$employee) {
            return $this->json(['errors' => ['Employee not found']], 404);
        }

        try {
            $rent = $this->rentService->createRent(
                $client,
                $car,
                $employee,
                new \DateTime($data['start_date']),
                new \DateTime($data['end_date']),
                $data['total_amount'],
                RentStatus::from($data['status'])
            );
            $this->em->flush();
        } catch (\RuntimeException $e) {
            return $this->json(['errors' => [$e->getMessage()]], 409);
        }

        return $this->json(['id' => $rent->getId()], 201);
    }

    #[Route('', methods: ['GET'])]
    #[IsGranted('ROLE_EMPLOYEE')]
    public function list(): JsonResponse
    {
        $rents = $this->rentService->getAllRents();

        return $this->json(array_map([$this, 'serializeRent'], $rents));
    }

    #[Route('/{id}', methods: ['GET'])]
    public function get(int $id): JsonResponse
    {
        $rent = $this->rentService->getRentById($id);

        if (!$rent) {
            return $this->json(['error' => 'Rent not found'], 404);
        }

        return $this->json($this->serializeRent($rent));
    }

    #[Route('/{id}', methods: ['DELETE'])]
    #[IsGranted('ROLE_EMPLOYEE')]
    public function delete(int $id): Response
    {
        $rent = $this->rentService->getRentById($id);

        if (!$rent) {
            return $this->json(['error' => 'Rent not found'], 404);
        }

        try {
            $this->rentService->deleteRent($rent);
        } catch (\RuntimeException $e) {
            return $this->json(['error' => $e->getMessage()], 409);
        }

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }

    private function serializeRent(Rent $rent): array
    {
        return [
            'id' => $rent->getId(),
            'client_id' => $rent->getClient()?->getId(),
            'car_id' => $rent->getCar()?->getId(),
            'employee_id' => $rent->getEmployee()?->getId(),
            'start_date' => $rent->getStartDate()?->format('Y-m-d'),
            'end_date' => $rent->getEndDate()?->format('Y-m-d'),
            'total_amount' => $rent->getTotalAmount(),
            'status' => $rent->getStatus()?->value,
            'fines_count' => $rent->getFines()->count()
        ];
    }
}
