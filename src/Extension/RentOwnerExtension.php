<?php
declare(strict_types=1);

namespace App\Extension;

use App\Entity\Rent;
use Doctrine\ORM\QueryBuilder;

class RentOwnerExtension extends AbstractCurrentUserExtension
{
    public function getResourceClass(): string
    {
        return Rent::class;
    }

    public function buildQuery(QueryBuilder $queryBuilder): void
    {
        // Rent -> Client -> User
        $rootAlias = $queryBuilder->getRootAliases()[self::FIRST_ELEMENT_ARRAY];
        $user = $this->security->getUser();
        
        if ($user) {
            $queryBuilder
                ->join(sprintf('%s.client', $rootAlias), 'c')
                ->andWhere('c.user = :current_user')
                ->setParameter('current_user', $user);
        }
    }
}
