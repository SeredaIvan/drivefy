<?php

namespace App\Controller;

use App\Entity\Client;
use App\Entity\Employee;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/register', name: 'api_register_')]
class RegistrationController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private UserPasswordHasherInterface $passwordHasher,
        private ValidatorInterface $validator
    ) {}

    #[Route('/client', name: 'client', methods: ['POST'])]
    public function registerClient(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);


        $user = new User();
        $user->setEmail($data['email'] ?? '');
        $user->setRoles(['ROLE_CLIENT']);
        $hashedPassword = $this->passwordHasher->hashPassword($user, $data['password'] ?? '');
        $user->setPassword($hashedPassword);

        $errors = $this->validator->validate($user);
        if (count($errors) > 0) {
            return $this->json(['errors' => (string) $errors], 400);
        }

        $client = new Client();
        $client->setFirstName($data['first_name'] ?? '');
        $client->setLastName($data['last_name'] ?? '');
        $client->setPhone($data['phone'] ?? '');
        $client->setEmail($data['email'] ?? '');
        $client->setDriverLicenseNumber($data['driver_license_number'] ?? '');
        $client->setRegistrationDate(new \DateTimeImmutable());
        $client->setUser($user);

        $clientErrors = $this->validator->validate($client);
        if (count($clientErrors) > 0) {
            return $this->json(['errors' => (string) $clientErrors], 400);
        }

        $this->entityManager->persist($user);
        $this->entityManager->persist($client);
        $this->entityManager->flush();

        return $this->json([
            'message' => 'Client registered successfully',
            'email' => $user->getUserIdentifier()
        ], 201);
    }

    #[Route('/employee', name: 'employee', methods: ['POST'])]
    public function registerEmployee(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);


        $user = new User();
        $user->setEmail($data['email'] ?? '');
        $user->setRoles(['ROLE_EMPLOYEE']);
        $hashedPassword = $this->passwordHasher->hashPassword($user, $data['password'] ?? '');
        $user->setPassword($hashedPassword);

        $errors = $this->validator->validate($user);
        if (count($errors) > 0) {
            return $this->json(['errors' => (string) $errors], 400);
        }


        $employee = new Employee();
        $employee->setFirstName($data['first_name'] ?? '');
        $employee->setLastName($data['last_name'] ?? '');
        $employee->setPosition($data['position'] ?? '');
        $employee->setHireDate(new \DateTime($data['hire_date'] ?? 'now'));
        $employee->setUser($user);


        $employeeErrors = $this->validator->validate($employee);
        if (count($employeeErrors) > 0) {
            return $this->json(['errors' => (string) $employeeErrors], 400);
        }

        $this->entityManager->persist($user);
        $this->entityManager->persist($employee);
        $this->entityManager->flush();

        return $this->json([
            'message' => 'Employee registered successfully',
            'email' => $user->getUserIdentifier()
        ], 201);
    }
}
