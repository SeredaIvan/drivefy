<?php

namespace App\Repository;

use App\Entity\Employee;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class EmployeeRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Employee::class);
    }

    public function persistAndFlush(Employee $employee): void
    {
        $this->getEntityManager()->persist($employee);
        $this->getEntityManager()->flush();
    }

    public function removeAndFlush(Employee $employee): void
    {
        $this->getEntityManager()->remove($employee);
        $this->getEntityManager()->flush();
    }

    /**
     * @param array $data
     * @param int $itemsPerPage
     * @param int $page
     * @return array
     */
    public function getAllEmployeesByFilter(array $data, int $itemsPerPage, int $page): array
    {
        $queryBuilder = $this->createQueryBuilder('employee');

        // Filter by firstName
        if (isset($data['firstName'])) {
            $queryBuilder->andWhere('employee.firstName LIKE :firstName')
                ->setParameter('firstName', '%' . $data['firstName'] . '%');
        }

        // Filter by lastName
        if (isset($data['lastName'])) {
            $queryBuilder->andWhere('employee.lastName LIKE :lastName')
                ->setParameter('lastName', '%' . $data['lastName'] . '%');
        }

        // Filter by position
        if (isset($data['position'])) {
            $queryBuilder->andWhere('employee.position LIKE :position')
                ->setParameter('position', '%' . $data['position'] . '%');
        }

        // Filter by branch_id
        if (isset($data['branch_id'])) {
            $queryBuilder->andWhere('employee.branch = :branch_id')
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
