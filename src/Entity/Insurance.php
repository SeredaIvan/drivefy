<?php

namespace App\Entity;

use App\Repository\InsuranceRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: InsuranceRepository::class)]
#[ORM\Table(name: "insurances")]
class Insurance
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\OneToOne(inversedBy: 'insurance', cascade: ['persist', 'remove'])]
    #[ORM\JoinColumn(name: "car_id", referencedColumnName: "id", nullable: false)]
    private ?Car $car = null;

    #[ORM\Column(length: 100)]
    private ?string $company_name = null;

    #[ORM\Column(length: 100)]
    private ?string $policy_number = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    private ?\DateTime $expiry_date = null;
    /**
     * @var Insurance|null
     */


    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCar(): ?Car
    {
        return $this->car;
    }

    public function setCar(?Car $car): static
    {
        $this->car = $car;
        return $this;
    }

    public function getCompanyName(): ?string
    {
        return $this->company_name;
    }

    public function setCompanyName(string $company_name): static
    {
        $this->company_name = $company_name;
        return $this;
    }

    public function getPolicyNumber(): ?string
    {
        return $this->policy_number;
    }

    public function setPolicyNumber(string $policy_number): static
    {
        $this->policy_number = $policy_number;
        return $this;
    }

    public function getExpiryDate(): ?\DateTime
    {
        return $this->expiry_date;
    }

    public function setExpiryDate(\DateTime $expiry_date): static
    {
        $this->expiry_date = $expiry_date;
        return $this;
    }

}
