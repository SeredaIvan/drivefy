<?php

namespace App\Controller;

use App\Entity\Client;
use App\Entity\Car;
use App\Entity\Review;
use App\Service\ReviewService;
use App\Service\RequestCheckerService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/reviews')]
#[IsGranted('IS_AUTHENTICATED_FULLY')]
class ReviewController extends AbstractController
{
    private const REQUIRED_FIELDS_FOR_CREATE = ['client_id', 'car_id', 'rating'];

    public function __construct(
        private readonly ReviewService $service,
        private readonly RequestCheckerService $requestCheckerService,
        private readonly EntityManagerInterface $em
    ) {}

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $this->requestCheckerService->check($data, self::REQUIRED_FIELDS_FOR_CREATE);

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
            $data['comment'] ?? null,
            new \DateTime()
        );
        $this->em->flush();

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
    #[IsGranted('ROLE_EMPLOYEE')]
    public function update(int $id, Request $request): JsonResponse
    {
        $review = $this->em->getRepository(Review::class)->find($id);

        if (!$review) {
            return new JsonResponse(['error' => 'Review not found'], 404);
        }

        $data = json_decode($request->getContent(), true);

        if (isset($data['client_id'])) {
            $client = $this->em->getRepository(Client::class)->find($data['client_id']);
            if ($client) {
                $data['client'] = $client;
            }
            unset($data['client_id']);
        }

        if (isset($data['car_id'])) {
            $car = $this->em->getRepository(Car::class)->find($data['car_id']);
            if ($car) {
                $data['car'] = $car;
            }
            unset($data['car_id']);
        }

        $this->service->updateReview($review, $data);
        $this->em->flush();

        return new JsonResponse(['id' => $review->getId()]);
    }

    #[Route('/{id}', methods: ['DELETE'])]
    #[IsGranted('ROLE_EMPLOYEE')]
    public function delete(int $id): JsonResponse
    {
        $review = $this->em->getRepository(Review::class)->find($id);

        if (!$review) {
            return new JsonResponse(['error' => 'Review not found'], 404);
        }

        $this->service->deleteReview($review);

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
