<?php

namespace App\Service;

use App\Entity\Client;
use App\Repository\ClientRepository;
use Doctrine\ORM\EntityManagerInterface;

class ClientService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private ClientRepository $clientRepository,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function createClient(
        string $firstName,
        string $lastName,
        string $phone,
        string $email,
        string $driverLicenseNumber
    ): Client {
        $client = $this->createClientObject($firstName, $lastName, $phone, $email, $driverLicenseNumber);
        
        $this->requestCheckerService->validateRequestDataByConstraints($client);
        
        $this->entityManager->persist($client);

        return $client;
    }

    private function createClientObject(
        string $firstName,
        string $lastName,
        string $phone,
        string $email,
        string $driverLicenseNumber
    ): Client {
        $client = new Client();
        $client->setFirstName($firstName)
            ->setLastName($lastName)
            ->setPhone($phone)
            ->setEmail($email)
            ->setDriverLicenseNumber($driverLicenseNumber)
            ->setRegistrationDate(new \DateTimeImmutable());

        return $client;
    }

    public function updateClient(Client $client, array $data): void
    {
        foreach ($data as $key => $value) {
            $method = 'set' . ucfirst(strtolower($key));
            if (!method_exists($client, $method)) {
                continue;
            }
            $client->$method($value);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($client);
    }

    public function deleteClient(Client $client): void
    {
        $this->entityManager->remove($client);
        $this->entityManager->flush();
    }

    public function getAllClients(): array
    {
        return $this->clientRepository->findAll();
    }

    public function getClientById(int $id): ?Client
    {
        return $this->clientRepository->find($id);
    }
}
