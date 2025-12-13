<?php

namespace App\Service;

use App\Entity\Review;
use App\Entity\Client;
use App\Entity\Car;
use Doctrine\ORM\EntityManagerInterface;

class ReviewService
{
    public function __construct(
        private EntityManagerInterface $em,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function createReview(
        Client $client,
        Car $car,
        int $rating,
        ?string $comment,
        \DateTime $date
    ): Review {
        $review = $this->createReviewObject($client, $car, $rating, $comment, $date);
        
        $this->requestCheckerService->validateRequestDataByConstraints($review);
        
        $this->em->persist($review);

        return $review;
    }

    private function createReviewObject(
        Client $client,
        Car $car,
        int $rating,
        ?string $comment,
        \DateTime $date
    ): Review {
        $review = (new Review())
            ->setClient($client)
            ->setCar($car)
            ->setRating($rating)
            ->setComment($comment)
            ->setDate($date);

        return $review;
    }

    public function updateReview(Review $review, array $data): void
    {
        foreach ($data as $key => $value) {
            $method = 'set' . ucfirst(strtolower($key));
            if (!method_exists($review, $method)) {
                continue;
            }
            $review->$method($value);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($review);
    }

    public function deleteReview(Review $review): void
    {
        $this->em->remove($review);
        $this->em->flush();
    }

    public function getAllReviews(): array
    {
        return $this->em->getRepository(Review::class)->findAll();
    }

    public function getReviewById(int $id): ?Review
    {
        return $this->em->getRepository(Review::class)->find($id);
    }
}
