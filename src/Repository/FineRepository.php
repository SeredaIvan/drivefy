<?php

namespace App\Repository;

use App\Entity\Fine;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Fine>
 */
class FineRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Fine::class);
    }

    //    /**
    //     * @return Fine[] Returns an array of Fine objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('f')
    //            ->andWhere('f.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('f.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?Fine
    //    {
    //        return $this->createQueryBuilder('f')
    //            ->andWhere('f.exampleField = :val')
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
    public function getAllFinesByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('fine');

        // Filter by rent_id
        if (isset($data['rent_id'])) {
            $queryBuilder->andWhere('fine.rent = :rent_id')
                ->setParameter('rent_id', $data['rent_id']);
        }

        // Filter by amount range
        if (isset($data['amount_min'])) {
            $queryBuilder->andWhere('fine.amount >= :amount_min')
                ->setParameter('amount_min', $data['amount_min']);
        }
        if (isset($data['amount_max'])) {
            $queryBuilder->andWhere('fine.amount <= :amount_max')
                ->setParameter('amount_max', $data['amount_max']);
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
