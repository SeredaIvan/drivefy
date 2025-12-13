<?php

namespace App\Controller;

use App\Entity\Employee;
use App\Repository\EmployeeRepository;
use App\Service\EmployeeService;
use App\Service\RequestCheckerService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/employees')]
#[IsGranted('ROLE_EMPLOYEE')]
class EmployeeController extends AbstractController
{
    private const REQUIRED_FIELDS_FOR_CREATE = ['first_name', 'last_name', 'position', 'branch_id', 'hire_date'];

    public function __construct(
        private readonly EmployeeRepository $employeeRepository,
        private readonly RequestCheckerService $requestCheckerService,
        private readonly EmployeeService $service,
        private readonly EntityManagerInterface $em
    ) {}

    #[Route('', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $employees = $this->employeeRepository->findAll();
        return $this->json([
            'data' => array_map(fn($employee) => $this->serializeEmployee($employee), $employees)
        ]);
    }

    #[Route('/{id}', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $employee = $this->employeeRepository->find($id);

        if (!$employee) {
            return $this->json(['error' => 'Employee not found'], 404);
        }

        return $this->json($this->serializeEmployee($employee));
    }


    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $this->requestCheckerService->check($data, self::REQUIRED_FIELDS_FOR_CREATE);

        $employee = $this->service->create($data);
        $this->em->flush();

        return $this->json(['id'=>$employee->getId()], 201);
    }

    #[Route('/{id}', methods: ['PUT', 'PATCH'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $employee = $this->employeeRepository->find($id);

        if (!$employee) {
            return $this->json(['error' => 'Employee not found'], 404);
        }

        $data = json_decode($request->getContent(), true);

        $this->service->update($employee, $data);
        $this->em->flush();

        return $this->json(['id'=>$employee->getId()]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $employee = $this->employeeRepository->find($id);

        if (!$employee) {
            return $this->json(['error' => 'Employee not found'], 404);
        }

        $this->service->delete($employee);

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }

    private function serializeEmployee(Employee $employee): array
    {
        return [
            'id' => $employee->getId(),
            'firstName' => $employee->getFirstName(),
            'lastName' => $employee->getLastName(),
            'position' => $employee->getPosition(),
            'branch' => [
                'id' => $employee->getBranch()->getId(),
                'name' => $employee->getBranch()->getName(),
                'address' => $employee->getBranch()->getAddress()
            ],
            'hireDate'=> $employee->getHireDate()
        ];
    }
}
