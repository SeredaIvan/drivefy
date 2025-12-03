<?php

namespace App\Controller;

use App\Service\ClientService;
use App\Validator\ClientValidator;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Response;

#[Route('/clients')]
class ClientController extends AbstractController
{
    public function __construct(
        private readonly ClientService $clientService,
        private readonly ClientValidator $clientValidator
    ) {}

    #[Route('', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $clients = $this->clientService->getAllClients();
        return $this->json(array_map([$this, 'serializeClient'], $clients));
    }

    #[Route('/{id}', methods: ['GET'])]
    public function get(int $id): JsonResponse
    {
        $client = $this->clientService->getClientById($id);

        if (!$client) {
            return $this->json(['error' => 'Client not found'], 404);
        }

        return $this->json($this->serializeClient($client));
    }

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        $errors = $this->clientValidator->validate($data);
        if ($errors) {
            return $this->json(['errors' => $errors], 400);
        }

        $client = $this->clientService->createClient(
            $data['first_name'],
            $data['last_name'],
            $data['phone'],
            $data['email'],
            $data['driver_license_number']
        );

        return $this->json(['id' => $client->getId()], 201);
    }

    #[Route('/{id}', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $client = $this->clientService->getClientById($id);
        if (!$client) {
            return $this->json(['error' => 'Client not found'], 404);
        }

        $data = json_decode($request->getContent(), true);

        $errors = $this->clientValidator->validate($data);
        if ($errors) {
            return $this->json(['errors' => $errors], 400);
        }

        $this->clientService->updateClient(
            $client,
            $data['first_name'],
            $data['last_name'],
            $data['phone'],
            $data['email'],
            $data['driver_license_number']
        );

        return $this->json(['id' => $id]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $client = $this->clientService->getClientById($id);
        if (!$client) {
            return $this->json(['error' => 'Client not found'], 404);
        }

        $this->clientService->deleteClient($client);

        return $this->json(null,Response::HTTP_NO_CONTENT);
    }

    private function serializeClient($client): array
    {
        return [
            'id' => $client->getId(),
            'first_name' => $client->getFirstName(),
            'last_name' => $client->getLastName(),
            'phone' => $client->getPhone(),
            'email' => $client->getEmail(),
            'driver_license_number' => $client->getDriverLicenseNumber(),
            'registration_date' => $client->getRegistrationDate()->format('Y-m-d H:i:s'),
        ];
    }
}
