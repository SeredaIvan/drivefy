<?php

namespace App\Repository;

use App\Entity\Review;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Review>
 */
class ReviewRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Review::class);
    }

    //    /**
    //     * @return Review[] Returns an array of Review objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('r')
    //            ->andWhere('r.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('r.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?Review
    //    {
    //        return $this->createQueryBuilder('r')
    //            ->andWhere('r.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->getQuery()
    //            ->getOneOrNullResult()
    //        ;
    //    }

    /**
     * @param array $data
     * @param int $itemsPerPage
     * @param int $page
     * @return array
     */
    public function getAllReviewsByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('review');

        // Filter by client_id
        if (isset($data['client_id'])) {
            $queryBuilder->andWhere('review.client = :client_id')
                ->setParameter('client_id', $data['client_id']);
        }

        // Filter by car_id
        if (isset($data['car_id'])) {
            $queryBuilder->andWhere('review.car = :car_id')
                ->setParameter('car_id', $data['car_id']);
        }

        // Filter by rating (exact or range)
        if (isset($data['rating'])) {
            $queryBuilder->andWhere('review.rating = :rating')
                ->setParameter('rating', $data['rating']);
        }
        if (isset($data['rating_min'])) {
            $queryBuilder->andWhere('review.rating >= :rating_min')
                ->setParameter('rating_min', $data['rating_min']);
        }
        if (isset($data['rating_max'])) {
            $queryBuilder->andWhere('review.rating <= :rating_max')
                ->setParameter('rating_max', $data['rating_max']);
        }

        // Filter by date range
        if (isset($data['date_from'])) {
            $queryBuilder->andWhere('review.date >= :date_from')
                ->setParameter('date_from', new \DateTime($data['date_from']));
        }
        if (isset($data['date_to'])) {
            $queryBuilder->andWhere('review.date <= :date_to')
                ->setParameter('date_to', new \DateTime($data['date_to']));
        }

        // Pagination
        $paginator = new \Doctrine\ORM\Tools\Pagination\Paginator($queryBuilder);
        $totalItems = count($paginator);
        $pagesCount = ceil($totalItems / $itemsPerPage);

        $paginator
            ->getQuery()
            ->setFirstResult($itemsPerPage * ($page - 1))
            ->setMaxResults($itemsPerPage);

        return [
            'items' => $paginator->getQuery()->getResult(),
            'totalPageCount' => $pagesCount,
            'totalItems' => $totalItems,
            'currentPage' => $page,
            'itemsPerPage' => $itemsPerPage
        ];
    }
}
