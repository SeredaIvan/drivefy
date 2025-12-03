<?php

namespace App\Controller;

use App\Entity\Client;
use App\Entity\Car;
use App\Entity\Review;
use App\Service\ReviewService;
use App\Validator\ReviewValidator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/reviews')]
class ReviewController extends AbstractController
{
    public function __construct(
        private readonly ReviewService $service,
        private readonly ReviewValidator $validator,
        private readonly EntityManagerInterface $em
    ) {}

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        $errors = $this->validator->validate($data);
        if ($errors) {
            return new JsonResponse(['errors' => $errors], 400);
        }

        $client = $this->em->getRepository(Client::class)->find($data['client_id']);
        $car = $this->em->getRepository(Car::class)->find($data['car_id']);

        if (!$client) {
            return new JsonResponse(['errors' => ['Client not found']], 404);
        }

        if (!$car) {
            return new JsonResponse(['errors' => ['Car not found']], 404);
        }

        $review = $this->service->createReview(
            $client,
            $car,
            (int) $data['rating'],
            $data['comment'],
            new \DateTime()
        );

        return new JsonResponse(['id' => $review->getId()], 201);
    }

    #[Route('', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $reviews = $this->em->getRepository(Review::class)->findAll();
        $data = array_map([$this, 'serializeReview'], $reviews);

        return new JsonResponse($data);
    }

    #[Route('/{id}', methods: ['GET'])]
    public function get(int $id): JsonResponse
    {
        $review = $this->em->getRepository(Review::class)->find($id);

        if (!$review) {
            return new JsonResponse(['error' => 'Review not found'], 404);
        }

        return new JsonResponse($this->serializeReview($review));
    }

    #[Route('/{id}', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $review = $this->em->getRepository(Review::class)->find($id);

        if (!$review) {
            return new JsonResponse(['error' => 'Review not found'], 404);
        }

        $data = json_decode($request->getContent(), true);
        $errors = $this->validator->validate($data);
        if ($errors) {
            return new JsonResponse(['errors' => $errors], 400);
        }

        if (isset($data['client_id'])) {
            $client = $this->em->getRepository(Client::class)->find($data['client_id']);
            if (!$client) {
                return new JsonResponse(['error' => 'Client not found'], 404);
            }
            $review->setClient($client);
        }

        if (isset($data['car_id'])) {
            $car = $this->em->getRepository(Car::class)->find($data['car_id']);
            if (!$car) {
                return new JsonResponse(['error' => 'Car not found'], 404);
            }
            $review->setCar($car);
        }

        $review->setRating((int)($data['rating'] ?? $review->getRating()))
            ->setComment($data['comment'] ?? $review->getComment())
            ->setDate(new \DateTime());

        $this->em->flush();

        return new JsonResponse(['id' => $review->getId()]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $review = $this->em->getRepository(Review::class)->find($id);

        if (!$review) {
            return new JsonResponse(['error' => 'Review not found'], 404);
        }

        $this->em->remove($review);
        $this->em->flush();

        return $this->json(null,Response::HTTP_NO_CONTENT);
    }

    private function serializeReview(Review $review): array
    {
        return [
            'id' => $review->getId(),
            'client' => [
                'id' => $review->getClient()?->getId(),
                'first_name' => $review->getClient()?->getFirstName(),
                'last_name' => $review->getClient()?->getLastName(),
            ],
            'car' => [
                'id' => $review->getCar()?->getId(),
                'brand' => $review->getCar()?->getBrand(),
                'model' => $review->getCar()?->getModel(),
                'license_plate' => $review->getCar()?->getLicensePlate(),
            ],
            'rating' => $review->getRating(),
            'comment' => $review->getComment(),
            'date' => $review->getDate()?->format('Y-m-d H:i:s'),
        ];
    }
}
