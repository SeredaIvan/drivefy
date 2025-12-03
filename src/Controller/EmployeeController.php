<?php

namespace App\Controller;

use App\Entity\Employee;
use App\Repository\EmployeeRepository;
use App\Service\EmployeeService;
use App\Validator\EmployeeValidator;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/employees')]
class EmployeeController extends AbstractController
{
    public function __construct(
        private readonly EmployeeRepository $employeeRepository,
        private readonly EmployeeValidator $validator,
        private readonly EmployeeService $service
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
        $this->validator->validate($data);

        $employee = $this->service->create($data);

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
        $this->validator->validate($data);

        $updated = $this->service->update($employee, $data);

        return $this->json(['id'=>$employee->getId()], 201);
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
