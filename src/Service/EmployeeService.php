<?php

namespace App\Service;

use App\Entity\Employee;
use App\Repository\EmployeeRepository;
use App\Repository\BranchRepository;
use Doctrine\ORM\EntityManagerInterface;

class EmployeeService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly EmployeeRepository $employeeRepository,
        private readonly BranchRepository $branchRepository,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function create(array $data): Employee
    {
        $employee = $this->createEmployeeObject($data);
        
        $this->requestCheckerService->validateRequestDataByConstraints($employee);
        
        $this->employeeRepository->persistAndFlush($employee);

        return $employee;
    }

    private function createEmployeeObject(array $data): Employee
    {
        $employee = new Employee();
        $employee->setFirstName($data['first_name']);
        $employee->setLastName($data['last_name']);
        $employee->setPosition($data['position']);
        $employee->setHireDate(new \DateTime($data['hire_date']));

        $branch = $this->branchRepository->find($data['branch_id']);
        $employee->setBranch($branch);

        return $employee;
    }

    public function update(Employee $employee, array $data): void
    {
        if (isset($data['first_name'])) $employee->setFirstName($data['first_name']);
        if (isset($data['last_name'])) $employee->setLastName($data['last_name']);
        if (isset($data['position'])) $employee->setPosition($data['position']);
        if (isset($data['hire_date'])) $employee->setHireDate(new \DateTime($data['hire_date']));
        if (isset($data['branch_id'])) {
            $branch = $this->branchRepository->find($data['branch_id']);
            $employee->setBranch($branch);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($employee);
    }

    public function delete(Employee $employee): void
    {
        $this->employeeRepository->removeAndFlush($employee);
    }
}
