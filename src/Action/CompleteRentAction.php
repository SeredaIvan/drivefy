<?php

namespace App\Action;

use App\Entity\Rent;
use App\Enum\RentStatus;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Attribute\AsController;

#[AsController]
class CompleteRentAction extends AbstractController
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function __invoke(Rent $data): Rent
    {
        $data->setStatus(RentStatus::COMPLETED);
        
        return $data;
    }
}
