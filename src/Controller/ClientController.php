<?php

namespace App\Controller;

use App\Service\ClientService;
use App\Service\RequestCheckerService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Response;

#[Route('/clients')]
class ClientController extends AbstractController
{
    private const REQUIRED_FIELDS_FOR_CREATE = [
        'first_name', 'last_name', 'phone', 'email', 'driver_license_number'
    ];
    private const ITEMS_PER_PAGE = 10;

    public function __construct(
        private readonly ClientService $clientService,
        private readonly RequestCheckerService $requestCheckerService,
        private readonly EntityManagerInterface $entityManager
    ) {}

    #[Route('', methods: ['GET'])]
    public function list(Request $request): JsonResponse
    {
        $requestData = $request->query->all();

        $itemsPerPage = isset($requestData['itemsPerPage'])
            ? (int)$requestData['itemsPerPage']
            : self::ITEMS_PER_PAGE;

        $page = isset($requestData['page'])
            ? (int)$requestData['page']
            : 1;

        $data = $this->entityManager
            ->getRepository(\App\Entity\Client::class)
            ->getAllClientsByFilter($requestData, $itemsPerPage, $page);

        return new JsonResponse($data);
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
        $requestData = json_decode($request->getContent(), true);
        $this->requestCheckerService->check($requestData, self::REQUIRED_FIELDS_FOR_CREATE);

        $client = $this->clientService->createClient(
            $requestData['first_name'],
            $requestData['last_name'],
            $requestData['phone'],
            $requestData['email'],
            $requestData['driver_license_number']
        );

        $this->entityManager->flush();

        return $this->json($this->serializeClient($client), Response::HTTP_CREATED);
    }

    #[Route('/{id}', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $client = $this->clientService->getClientById($id);
        if (!$client) {
            return $this->json(['error' => 'Client not found'], 404);
        }

        $requestData = json_decode($request->getContent(), true);

        $this->clientService->updateClient($client, $requestData);
        $this->entityManager->flush();

        return $this->json($this->serializeClient($client));
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $client = $this->clientService->getClientById($id);
        if (!$client) {
            return $this->json(['error' => 'Client not found'], 404);
        }

        $this->clientService->deleteClient($client);

        return $this->json(null, Response::HTTP_NO_CONTENT);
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
