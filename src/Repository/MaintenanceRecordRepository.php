<?php

namespace App\Repository;

use App\Entity\MaintenanceRecord;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<MaintenanceRecord>
 */
class MaintenanceRecordRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, MaintenanceRecord::class);
    }

    //    /**
    //     * @return MaintenanceRecord[] Returns an array of MaintenanceRecord objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('m')
    //            ->andWhere('m.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('m.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?MaintenanceRecord
    //    {
    //        return $this->createQueryBuilder('m')
    //            ->andWhere('m.exampleField = :val')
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
    public function getAllMaintenanceRecordsByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('record');

        // Filter by car_id
        if (isset($data['car_id'])) {
            $queryBuilder->andWhere('record.car = :car_id')
                ->setParameter('car_id', $data['car_id']);
        }

        // Filter by date range
        if (isset($data['date_from'])) {
            $queryBuilder->andWhere('record.date >= :date_from')
                ->setParameter('date_from', new \DateTime($data['date_from']));
        }
        if (isset($data['date_to'])) {
            $queryBuilder->andWhere('record.date <= :date_to')
                ->setParameter('date_to', new \DateTime($data['date_to']));
        }

        // Filter by cost range
        if (isset($data['cost_min'])) {
            $queryBuilder->andWhere('record.cost >= :cost_min')
                ->setParameter('cost_min', $data['cost_min']);
        }
        if (isset($data['cost_max'])) {
            $queryBuilder->andWhere('record.cost <= :cost_max')
                ->setParameter('cost_max', $data['cost_max']);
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
