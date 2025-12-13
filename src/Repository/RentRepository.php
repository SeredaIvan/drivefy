<?php

namespace App\Repository;

use App\Entity\Rent;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Rent>
 */
class RentRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Rent::class);
    }

    //    /**
    //     * @return Rent[] Returns an array of Rent objects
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

    //    public function findOneBySomeField($value): ?Rent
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
    public function getAllRentsByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('rent');

        // Filter by client_id
        if (isset($data['client_id'])) {
            $queryBuilder->andWhere('rent.client = :client_id')
                ->setParameter('client_id', $data['client_id']);
        }

        // Filter by car_id
        if (isset($data['car_id'])) {
            $queryBuilder->andWhere('rent.car = :car_id')
                ->setParameter('car_id', $data['car_id']);
        }

        // Filter by employee_id
        if (isset($data['employee_id'])) {
            $queryBuilder->andWhere('rent.employee = :employee_id')
                ->setParameter('employee_id', $data['employee_id']);
        }

        // Filter by status
        if (isset($data['status'])) {
            $queryBuilder->andWhere('rent.status = :status')
                ->setParameter('status', $data['status']);
        }

        // Filter by start_date range
        if (isset($data['start_date_from'])) {
            $queryBuilder->andWhere('rent.start_date >= :start_date_from')
                ->setParameter('start_date_from', new \DateTime($data['start_date_from']));
        }
        if (isset($data['start_date_to'])) {
            $queryBuilder->andWhere('rent.start_date <= :start_date_to')
                ->setParameter('start_date_to', new \DateTime($data['start_date_to']));
        }

        // Filter by end_date range
        if (isset($data['end_date_from'])) {
            $queryBuilder->andWhere('rent.end_date >= :end_date_from')
                ->setParameter('end_date_from', new \DateTime($data['end_date_from']));
        }
        if (isset($data['end_date_to'])) {
            $queryBuilder->andWhere('rent.end_date <= :end_date_to')
                ->setParameter('end_date_to', new \DateTime($data['end_date_to']));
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
