<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use App\Repository\PaymentRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use App\Enum\PaymentEnum;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ApiResource(
    operations: [
        new GetCollection(),
        new Post(denormalizationContext: ['groups' => ['payment:write']]),
        new Get(),
        new Put(denormalizationContext: ['groups' => ['payment:write']]),
        new Delete()
    ],
    normalizationContext: ['groups' => ['payment:read']],
    denormalizationContext: ['groups' => ['payment:write']],
    paginationEnabled: true
)]
#[ORM\Entity(repositoryClass: PaymentRepository::class)]
#[ORM\Table(name: "payments")]
class Payment
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['payment:read', 'payment:write', 'rent:read'])]
    private ?int $id = null;

    #[ORM\OneToOne(cascade: ['persist', 'remove'])]
    #[ORM\JoinColumn(name: "rent_id", referencedColumnName: "id", nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull(message: 'Rent cannot be null.')]
    #[Groups(['payment:read', 'payment:write'])]
    private ?Rent $rent = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    #[Assert\NotNull(message: 'Payment date cannot be null.')]
    #[Groups(['payment:read', 'payment:write'])]
    private ?\DateTime $payment_date = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank(message: 'Amount cannot be blank.')]
    #[Assert\Positive(message: 'Amount must be positive.')]
    #[Groups(['payment:read', 'payment:write', 'rent:read'])]
    private ?string $amount = null;

    #[ORM\Column(enumType: PaymentEnum::class)]
    #[Assert\NotNull(message: 'Payment method cannot be null.')]
    #[Groups(['payment:read', 'payment:write'])]
    private ?PaymentEnum $method = null;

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

    public function getPaymentDate(): ?\DateTime
    {
        return $this->payment_date;
    }

    public function setPaymentDate(\DateTime $payment_date): static
    {
        $this->payment_date = $payment_date;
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

    public function getMethod(): ?PaymentEnum
    {
        return $this->method;
    }

    public function setMethod(PaymentEnum $method): static
    {
        $this->method = $method;
        return $this;
    }
}
