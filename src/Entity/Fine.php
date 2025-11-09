<?php

namespace App\Entity;

use App\Repository\FineRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: FineRepository::class)]
class Fine
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'fines')]
    private ?Rent $rent_id = null;

    #[ORM\Column(type: Types::TEXT)]
    private ?string $desctription = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 0)]
    private ?string $amount = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getRentId(): ?Rent
    {
        return $this->rent_id;
    }

    public function setRentId(?Rent $rent_id): static
    {
        $this->rent_id = $rent_id;

        return $this;
    }

    public function getDesctription(): ?string
    {
        return $this->desctription;
    }

    public function setDesctription(string $desctription): static
    {
        $this->desctription = $desctription;

        return $this;
    }

    public function getAmount(): ?string
    {
        return $this->amount;
    }

    public function setAmount(string $amount): static
    {
        $this->amount = $amount;

        return $this;
    }
}
