<?php

namespace App\EventListener;

use App\Entity\Client;
use Doctrine\Bundle\DoctrineBundle\Attribute\AsEntityListener;
use Doctrine\ORM\Events;
use Doctrine\ORM\Event\PostUpdateEventArgs;

#[AsEntityListener(event: Events::postUpdate, method: 'postUpdate', entity: Client::class)]
class ClientUpdateListener
{
    public function postUpdate(Client $client, PostUpdateEventArgs $event): void
    {
        // Example logic: Log client update
    }
}
