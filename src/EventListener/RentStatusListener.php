<?php

namespace App\EventListener;

use App\Entity\Rent;
use Doctrine\Bundle\DoctrineBundle\Attribute\AsEntityListener;
use Doctrine\ORM\Events;
use Doctrine\ORM\Event\PostUpdateEventArgs;

#[AsEntityListener(event: Events::postUpdate, method: 'postUpdate', entity: Rent::class)]
class RentStatusListener
{
    public function postUpdate(Rent $rent, PostUpdateEventArgs $event): void
    {
        // Example logic: Log status change or perform side effects
        // For now, checks if status changed is not easily available in postUpdate without computing changesets manually 
        // or using PreUpdate. PostUpdate is for after DB commit.
        
        // Just a simple logic placeholder
        $status = $rent->getStatus();
    }
}
