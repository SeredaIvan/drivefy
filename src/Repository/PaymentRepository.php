<?php

namespace App\Repository;

use App\Entity\Payment;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Payment>
 */
class PaymentRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Payment::class);
    }

    //    /**
    //     * @return Payment[] Returns an array of Payment objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('p')
    //            ->andWhere('p.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('p.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?Payment
    //    {
    //        return $this->createQueryBuilder('p')
    //            ->andWhere('p.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->getQuery()
    //            ->getOneOrNullResult()
    //        ;
    //    }

    /**
     * @param array $data
     * @param int $items

PerPage
     * @param int $page
     * @return array
     */
    public function getAllPaymentsByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('payment');

        // Filter by rent_id
        if (isset($data['rent_id'])) {
            $queryBuilder->andWhere('payment.rent = :rent_id')
                ->setParameter('rent_id', $data['rent_id']);
        }

        // Filter by method
        if (isset($data['method'])) {
            $queryBuilder->andWhere('payment.method = :method')
                ->setParameter('method', $data['method']);
        }

        // Filter by payment_date range
        if (isset($data['payment_date_from'])) {
            $queryBuilder->andWhere('payment.payment_date >= :payment_date_from')
                ->setParameter('payment_date_from', new \DateTime($data['payment_date_from']));
        }
        if (isset($data['payment_date_to'])) {
            $queryBuilder->andWhere('payment.payment_date <= :payment_date_to')
                ->setParameter('payment_date_to', new \DateTime($data['payment_date_to']));
        }

        // Filter by amount range
        if (isset($data['amount_min'])) {
            $queryBuilder->andWhere('payment.amount >= :amount_min')
                ->setParameter('amount_min', $data['amount_min']);
        }
        if (isset($data['amount_max'])) {
            $queryBuilder->andWhere('payment.amount <= :amount_max')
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
