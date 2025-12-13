<?php

namespace App\Repository;

use App\Entity\Client;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Client>
 */
class ClientRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Client::class);
    }

//    /**
//     * @return Client[] Returns an array of Client objects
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

//    public function findOneBySomeField($value): ?Client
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
    public function getAllClientsByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('client');

        // Filter by first_name
        if (isset($data['first_name'])) {
            $queryBuilder->andWhere('client.first_name LIKE :first_name')
                ->setParameter('first_name', '%' . $data['first_name'] . '%');
        }

        // Filter by last_name
        if (isset($data['last_name'])) {
            $queryBuilder->andWhere('client.last_name LIKE :last_name')
                ->setParameter('last_name', '%' . $data['last_name'] . '%');
        }

        // Filter by phone
        if (isset($data['phone'])) {
            $queryBuilder->andWhere('client.phone LIKE :phone')
                ->setParameter('phone', '%' . $data['phone'] . '%');
        }

        // Filter by email
        if (isset($data['email'])) {
            $queryBuilder->andWhere('client.email LIKE :email')
                ->setParameter('email', '%' . $data['email'] . '%');
        }

        // Filter by driver_license_number (exact match)
        if (isset($data['driver_license_number'])) {
            $queryBuilder->andWhere('client.driver_license_number = :driver_license_number')
                ->setParameter('driver_license_number', $data['driver_license_number']);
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
