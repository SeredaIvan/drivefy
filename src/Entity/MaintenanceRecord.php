<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use App\Repository\MaintenanceRecordRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ApiResource(
    operations: [
        new GetCollection(),
        new Post(denormalizationContext: ['groups' => ['maintenance:write']]),
        new Get(),
        new Put(denormalizationContext: ['groups' => ['maintenance:write']]),
        new Delete()
    ],
    normalizationContext: ['groups' => ['maintenance:read']],
    denormalizationContext: ['groups' => ['maintenance:write']],
    paginationEnabled: true
)]
#[ORM\Entity(repositoryClass: MaintenanceRecordRepository::class)]
#[ORM\Table(name: "maintenance_records")]
class MaintenanceRecord
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['maintenance:read', 'maintenance:write'])]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'maintenanceRecords')]
    #[ORM\JoinColumn(name: "car_id", referencedColumnName: "id", nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull(message: 'Car cannot be null.')]
    #[Groups(['maintenance:read', 'maintenance:write'])]
    private ?Car $car = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    #[Assert\NotNull(message: 'Date cannot be null.')]
    #[Groups(['maintenance:read', 'maintenance:write'])]
    private ?\DateTime $date = null;

    #[ORM\Column(type: Types::TEXT)]
    #[Assert\NotBlank(message: 'Description cannot be blank.')]
    #[Groups(['maintenance:read', 'maintenance:write'])]
    private ?string $description = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank(message: 'Cost cannot be blank.')]
    #[Assert\PositiveOrZero(message: 'Cost must be zero or positive.')]
    #[Groups(['maintenance:read', 'maintenance:write'])]
    private ?string $cost = null;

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

    public function getDate(): ?\DateTime
    {
        return $this->date;
    }

    public function setDate(\DateTime $date): static
    {
        $this->date = $date;
        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(string $description): static
    {
        $this->description = $description;
        return $this;
    }

    public function getCost(): ?string
    {
        return $this->cost;
    }

    public function setCost(string $cost): static
    {
        $this->cost = $cost;
        return $this;
    }
}
