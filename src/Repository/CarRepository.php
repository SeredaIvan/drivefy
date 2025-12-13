<?php

namespace App\Repository;

use App\Entity\Car;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Car>
 */
class CarRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Car::class);
    }

    //    /**
    //     * @return Car[] Returns an array of Car objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('c')
    //            ->andWhere('c.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('c.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?Car
    //    {
    //        return $this->createQueryBuilder('c')
    //            ->andWhere('c.exampleField = :val')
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
    public function getAllCarsByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('car');

        // Filter by brand
        if (isset($data['brand'])) {
            $queryBuilder->andWhere('car.brand LIKE :brand')
                ->setParameter('brand', '%' . $data['brand'] . '%');
        }

        // Filter by model
        if (isset($data['model'])) {
            $queryBuilder->andWhere('car.model LIKE :model')
                ->setParameter('model', '%' . $data['model'] . '%');
        }

        // Filter by year (exact or range)
        if (isset($data['year'])) {
            $queryBuilder->andWhere('car.year = :year')
                ->setParameter('year', $data['year']);
        }
        if (isset($data['year_from'])) {
            $queryBuilder->andWhere('car.year >= :year_from')
                ->setParameter('year_from', $data['year_from']);
        }
        if (isset($data['year_to'])) {
            $queryBuilder->andWhere('car.year <= :year_to')
                ->setParameter('year_to', $data['year_to']);
        }

        // Filter by license_plate
        if (isset($data['license_plate'])) {
            $queryBuilder->andWhere('car.license_plate LIKE :license_plate')
                ->setParameter('license_plate', '%' . $data['license_plate'] . '%');
        }

        // Filter by status
        if (isset($data['status'])) {
            $queryBuilder->andWhere('car.status = :status')
                ->setParameter('status', $data['status']);
        }

        // Filter by type_id
        if (isset($data['type_id'])) {
            $queryBuilder->andWhere('car.type = :type_id')
                ->setParameter('type_id', $data['type_id']);
        }

        // Filter by branch_id
        if (isset($data['branch_id'])) {
            $queryBuilder->andWhere('car.branch = :branch_id')
                ->setParameter('branch_id', $data['branch_id']);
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
