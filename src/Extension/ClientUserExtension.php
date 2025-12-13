<?php
declare(strict_types=1);

namespace App\Extension;

use App\Entity\Client;
use Doctrine\ORM\QueryBuilder;

class ClientUserExtension extends AbstractCurrentUserExtension
{
    public function getResourceClass(): string
    {
        return Client::class;
    }

    public function buildQuery(QueryBuilder $queryBuilder): void
    {
        $rootAlias = $queryBuilder->getRootAliases()[self::FIRST_ELEMENT_ARRAY];
        $user = $this->security->getUser();
        if ($user) {
            $queryBuilder
                ->andWhere(sprintf('%s.user = :current_user', $rootAlias))
                ->setParameter('current_user', $user);
        }
    }
}
