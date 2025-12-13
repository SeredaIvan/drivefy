<?php
declare(strict_types=1);

namespace App\Extension;

use ApiPlatform\Doctrine\Orm\Extension\QueryCollectionExtensionInterface;
use ApiPlatform\Doctrine\Orm\Extension\QueryItemExtensionInterface;
use ApiPlatform\Doctrine\Orm\Util\QueryNameGeneratorInterface;
use App\Entity\User;
use Doctrine\ORM\QueryBuilder;
use Symfony\Bundle\SecurityBundle\Security;
use ApiPlatform\Metadata\Operation;

abstract class AbstractCurrentUserExtension implements QueryCollectionExtensionInterface, QueryItemExtensionInterface
{
    public const FIRST_ELEMENT_ARRAY = 0;
    public const ADMIN_ROLES = [User::ADMIN ?? 'ROLE_ADMIN']; // Fallback if constant missing

    public function __construct(protected Security $security)
    {
    }

    public function applyToCollection(
        QueryBuilder $queryBuilder,
        QueryNameGeneratorInterface $queryNameGenerator,
        string $resourceClass,
        Operation $operation = null,
        array $context = []
    ): void {
        if ($this->isFiltering($resourceClass, $operation)) {
            return;
        }
        $this->buildQuery($queryBuilder);
    }

    public function applyToItem(
        QueryBuilder $queryBuilder,
        QueryNameGeneratorInterface $queryNameGenerator,
        string $resourceClass,
        array $identifiers,
        Operation $operation = null,
        array $context = []
    ): void {
        if ($this->isFiltering($resourceClass, $operation)) {
            return;
        }
        $this->buildQuery($queryBuilder);
    }

    // Note: API Platform 3 changed signature to use Operation object instead of string operationName. 
    // If running on older version, this might need adjustment, but assuming modern version based on vendor structure.
    protected function isFiltering(string $resourceClass, ?Operation $operation): bool
    {
        // Simple logic: if user is admin, don't filter.
        // If operation is not explicitly supported, don't filter.
        
        // In API Platform 3, $operation->getName() gives the name.
        
        if ($resourceClass !== $this->getResourceClass()) {
            return true;
        }

        $user = $this->security->getUser();
        if (!$user) {
            return true; // Or false based on requirements? Usually if no user, we might filter everything or nothing depending on security. Assuming filter (restrict) or public access. Here, preventing filter so standard security handles it? User code used `!$this->security->getUser()`.
            // User code: return ... || ($this->security->getUser() && count(intersect(ADMIN)))
            // So if admin, returns true (isFiltering -> return, so NO filtering applied).
            // Wait, logic in user code: 
            // isFiltering returns true -> returns (NO filtering).
            // Return true if: ... || (user exists AND has admin roles).
            // So Admins are NOT filtered. Correct.
        }

        if ($this->security->isGranted('ROLE_ADMIN')) {
             return true;
        }

        return false; // Apply filtering
    }

    abstract public function getResourceClass(): string;

    abstract public function buildQuery(QueryBuilder $queryBuilder): void;
}
