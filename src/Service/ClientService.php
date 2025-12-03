<?php

namespace App\Service;

use App\Entity\Client;
use App\Repository\ClientRepository;
use Doctrine\ORM\EntityManagerInterface;

class ClientService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private ClientRepository $clientRepository
    ) {}

    public function createClient(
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

        $this->entityManager->persist($client);
        $this->entityManager->flush();

        return $client;
    }

    public function updateClient(
        Client $client,
        string $firstName,
        string $lastName,
        string $phone,
        string $email,
        string $driverLicenseNumber
    ): Client {
        $client->setFirstName($firstName)
            ->setLastName($lastName)
            ->setPhone($phone)
            ->setEmail($email)
            ->setDriverLicenseNumber($driverLicenseNumber);

        $this->entityManager->flush();

        return $client;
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
