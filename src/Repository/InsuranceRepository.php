<?php

namespace App\Repository;

use App\Entity\Insurance;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Insurance>
 */
class InsuranceRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Insurance::class);
    }

    //    /**
    //     * @return Insurance[] Returns an array of Insurance objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('i')
    //            ->andWhere('i.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('i.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?Insurance
    //    {
    //        return $this->createQueryBuilder('i')
    //            ->andWhere('i.exampleField = :val')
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
    public function getAllInsurancesByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('insurance');

        // Filter by car_id
        if (isset($data['car_id'])) {
            $queryBuilder->andWhere('insurance.car = :car_id')
                ->setParameter('car_id', $data['car_id']);
        }

        // Filter by company_name
        if (isset($data['company_name'])) {
            $queryBuilder->andWhere('insurance.company_name LIKE :company_name')
                ->setParameter('company_name', '%' . $data['company_name'] . '%');
        }

        // Filter by policy_number
        if (isset($data['policy_number'])) {
            $queryBuilder->andWhere('insurance.policy_number LIKE :policy_number')
                ->setParameter('policy_number', '%' . $data['policy_number'] . '%');
        }

        // Filter by expiry_date range
        if (isset($data['expiry_date_from'])) {
            $queryBuilder->andWhere('insurance.expiry_date >= :expiry_date_from')
                ->setParameter('expiry_date_from', new \DateTime($data['expiry_date_from']));
        }
        if (isset($data['expiry_date_to'])) {
            $queryBuilder->andWhere('insurance.expiry_date <= :expiry_date_to')
                ->setParameter('expiry_date_to', new \DateTime($data['expiry_date_to']));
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
