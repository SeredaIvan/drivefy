<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use App\Repository\InsuranceRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;

#[ApiResource(
    operations: [
        new GetCollection(),
        new Post(denormalizationContext: ['groups' => ['insurance:write']]),
        new Get(),
        new Put(denormalizationContext: ['groups' => ['insurance:write']]),
        new Delete()
    ],
    normalizationContext: ['groups' => ['insurance:read']],
    denormalizationContext: ['groups' => ['insurance:write']],
    paginationEnabled: true
)]
#[ORM\Entity(repositoryClass: InsuranceRepository::class)]
#[ORM\Table(name: "insurances")]
#[UniqueEntity(fields: ['policy_number'], message: 'This policy number already exists.')]
class Insurance
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['insurance:read', 'insurance:write'])]
    private ?int $id = null;

    #[ORM\OneToOne(inversedBy: 'insurance', cascade: ['persist', 'remove'])]
    #[ORM\JoinColumn(name: "car_id", referencedColumnName: "id", nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull(message: 'Car cannot be null.')]
    #[Groups(['insurance:read', 'insurance:write'])]
    private ?Car $car = null;

    #[ORM\Column(length: 100)]
    #[Assert\NotBlank(message: 'Company name cannot be blank.')]
    #[Assert\Length(max: 100)]
    #[Groups(['insurance:read', 'insurance:write'])]
    private ?string $company_name = null;

    #[ORM\Column(length: 100, unique: true)]
    #[Assert\NotBlank(message: 'Policy number cannot be blank.')]
    #[Assert\Length(max: 100)]
    #[Groups(['insurance:read', 'insurance:write'])]
    private ?string $policy_number = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    #[Assert\NotNull(message: 'Expiry date cannot be null.')]
    #[Assert\GreaterThanOrEqual('today', message: 'Expiry date must be today or in the future.')]
    #[Groups(['insurance:read', 'insurance:write'])]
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
