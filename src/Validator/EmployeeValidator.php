<?php

namespace App\Validator;

use App\Entity\Branch;
use App\Repository\BranchRepository;
use Symfony\Component\HttpFoundation\Exception\BadRequestException;

class EmployeeValidator
{
    public function __construct(
        private readonly BranchRepository $branchRepository
    ) {}

    public function validate(array $data): void
    {
        $required = ['first_name', 'last_name', 'position', 'branch_id', 'hire_date'];

        foreach ($required as $field) {
            if (!isset($data[$field]) || empty($data[$field])) {
                throw new BadRequestException("Field '$field' is required.");
            }
        }

        if (!preg_match('/^[a-zA-ZА-Яа-яІіЇїЄє\- ]+$/u', $data['first_name'])) {
            throw new BadRequestException("Invalid first_name format.");
        }

        if (!preg_match('/^[a-zA-ZА-Яа-яІіЇїЄє\- ]+$/u', $data['last_name'])) {
            throw new BadRequestException("Invalid last_name format.");
        }

        if (!is_string($data['position']) || strlen($data['position']) > 50) {
            throw new BadRequestException("Invalid position format.");
        }

        if (!$this->branchRepository->find($data['branch_id'])) {
            throw new BadRequestException("Branch with ID {$data['branch_id']} not found.");
        }

        if (!\DateTime::createFromFormat('Y-m-d', $data['hire_date'])) {
            throw new BadRequestException("hire_date must be in format Y-m-d.");
        }
    }
}
