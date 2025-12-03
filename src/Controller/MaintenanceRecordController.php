<?php

namespace App\Controller;

use App\Entity\Car;
use App\Entity\MaintenanceRecord;
use App\Service\MaintenanceRecordService;
use App\Validator\MaintenanceRecordValidator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/maintenance-records')]
class MaintenanceRecordController extends AbstractController
{
    public function __construct(
        private readonly MaintenanceRecordService $service,
        private readonly MaintenanceRecordValidator $validator,
        private readonly EntityManagerInterface $em
    ) {}

    #[Route('', methods: ['POST'])]
    public function create(Request $request): Response
    {
        $data = json_decode($request->getContent(), true);

        $errors = $this->validator->validate($data);
        if ($errors) {
            return $this->json(['errors' => $errors], 400);
        }

        $car = $this->em->getRepository(Car::class)->find($data['car_id']);
        if (!$car) {
            return $this->json(['errors' => ['Car not found']], 404);
        }

        $record = $this->service->createMaintenanceRecord(
            $car,
            new \DateTime($data['date']),
            $data['description'],
            $data['cost']
        );

        return $this->json(['id' => $record->getId()], 201);
    }

    #[Route('', methods: ['GET'])]
    public function list(): Response
    {
        $records = $this->service->getAllRecords();

        $result = array_map(fn(MaintenanceRecord $r) => [
            'id' => $r->getId(),
            'car_id' => $r->getCar()?->getId(),
            'date' => $r->getDate()?->format('Y-m-d'),
            'description' => $r->getDescription(),
            'cost' => $r->getCost(),
        ], $records);

        return $this->json($result);
    }

    #[Route('/{id}', methods: ['GET'])]
    public function get(int $id): Response
    {
        $record = $this->service->getRecordById($id);
        if (!$record) {
            return $this->json(['error' => 'Maintenance record not found'], 404);
        }

        return $this->json([
            'id' => $record->getId(),
            'car_id' => $record->getCar()?->getId(),
            'date' => $record->getDate()?->format('Y-m-d'),
            'description' => $record->getDescription(),
            'cost' => $record->getCost(),
        ]);
    }
    #[Route('/{id}', methods: ['PUT', 'PATCH'])]
    public function update(int $id, Request $request): Response
    {
        $record = $this->service->getRecordById($id);
        if (!$record) {
            return $this->json(['error' => 'Maintenance record not found'], 404);
        }

        $data = json_decode($request->getContent(), true);
        $errors = $this->validator->validate($data);
        if ($errors) {
            return $this->json(['errors' => $errors], 400);
        }

        if (isset($data['car_id'])) {
            $car = $this->em->getRepository(Car::class)->find($data['car_id']);
            if (!$car) {
                return $this->json(['errors' => ['Car not found']], 404);
            }
            $record->setCar($car);
        }

        if (isset($data['date'])) {
            $record->setDate(new \DateTime($data['date']));
        }

        if (isset($data['description'])) {
            $record->setDescription($data['description']);
        }

        if (isset($data['cost'])) {
            $record->setCost($data['cost']);
        }

        $this->em->flush();

        return $this->json([
            'id' => $record->getId(),
            'car_id' => $record->getCar()?->getId(),
            'date' => $record->getDate()?->format('Y-m-d'),
            'description' => $record->getDescription(),
            'cost' => $record->getCost(),
        ]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): Response
    {
        $record = $this->service->getRecordById($id);
        if (!$record) {
            return $this->json(['error' => 'Maintenance record not found'], 404);
        }

        $this->service->deleteRecord($record);

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }
}
