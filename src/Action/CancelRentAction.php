<?php

namespace App\Action;

use App\Entity\Rent;
use App\Enum\RentStatus;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Attribute\AsController;

#[AsController]
class CancelRentAction extends AbstractController
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function __invoke(Rent $data): Rent
    {
        $data->setStatus(RentStatus::CANCELED);
        
        // The entity is automatically persisted by API Platform, 
        // but explicit flush is sometimes good practice or required if bypassing standard flow.
        // API Platform's write listener normally handles flush.
        
        return $data;
    }
}
