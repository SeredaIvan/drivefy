<?php

namespace App\Service;

use App\Entity\Employee;
use App\Repository\EmployeeRepository;
use App\Repository\BranchRepository;

class EmployeeService
{
    public function __construct(
        private readonly EmployeeRepository $employeeRepository,
        private readonly BranchRepository $branchRepository
    ) {}

    public function create(array $data): Employee
    {
        $employee = new Employee();
        $employee->setFirstName($data['first_name']);
        $employee->setLastName($data['last_name']);
        $employee->setPosition($data['position']);
        $employee->setHireDate(new \DateTime($data['hire_date']));

        $branch = $this->branchRepository->find($data['branch_id']);
        $employee->setBranch($branch);

        $this->employeeRepository->persistAndFlush($employee);

        return $employee;
    }

    public function update(Employee $employee, array $data): Employee
    {
        if (isset($data['first_name'])) $employee->setFirstName($data['first_name']);
        if (isset($data['last_name'])) $employee->setLastName($data['last_name']);
        if (isset($data['position'])) $employee->setPosition($data['position']);
        if (isset($data['hire_date'])) $employee->setHireDate(new \DateTime($data['hire_date']));
        if (isset($data['branch_id'])) {
            $branch = $this->branchRepository->find($data['branch_id']);
            $employee->setBranch($branch);
        }

        $this->employeeRepository->persistAndFlush($employee);

        return $employee;
    }

    public function delete(Employee $employee): void
    {
        $this->employeeRepository->removeAndFlush($employee);
    }
}
