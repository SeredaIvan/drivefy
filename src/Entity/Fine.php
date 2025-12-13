<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use App\Repository\FineRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ApiResource(
    operations: [
        new GetCollection(),
        new Post(denormalizationContext: ['groups' => ['fine:write']]),
        new Get(),
        new Put(denormalizationContext: ['groups' => ['fine:write']]),
        new Delete()
    ],
    normalizationContext: ['groups' => ['fine:read']],
    denormalizationContext: ['groups' => ['fine:write']],
    paginationEnabled: true
)]
#[ORM\Entity(repositoryClass: FineRepository::class)]
#[ORM\Table(name: "fines")]
class Fine
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['fine:read', 'fine:write', 'rent:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'fines')]
    #[ORM\JoinColumn(name: "rent_id", referencedColumnName: "id", nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull(message: 'Rent cannot be null.')]
    #[Groups(['fine:read', 'fine:write'])]
    private ?Rent $rent = null;

    #[ORM\Column(type: Types::TEXT)]
    #[Assert\NotBlank(message: 'Description cannot be blank.')]
    #[Groups(['fine:read', 'fine:write', 'rent:read'])]
    private ?string $description = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank(message: 'Amount cannot be blank.')]
    #[Assert\Positive(message: 'Amount must be positive.')]
    #[Groups(['fine:read', 'fine:write', 'rent:read'])]
    private ?string $amount = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getRent(): ?Rent
    {
        return $this->rent;
    }

    public function setRent(?Rent $rent): static
    {
        $this->rent = $rent;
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
