<?php

namespace App\Service;

use App\Entity\Review;
use App\Entity\Client;
use App\Entity\Car;
use Doctrine\ORM\EntityManagerInterface;

class ReviewService
{
    public function __construct(private EntityManagerInterface $em) {}

    public function createReview(
        Client $client,
        Car $car,
        int $rating,
        string $comment,
        \DateTime $date
    ): Review {
        $review = (new Review())
            ->setClient($client)
            ->setCar($car)
            ->setRating($rating)
            ->setComment($comment)
            ->setDate($date);

        $this->em->persist($review);
        $this->em->flush();

        return $review;
    }
}
