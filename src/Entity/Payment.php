<?php

namespace App\Entity;

use App\Repository\PaymentRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use App\Enum\PaymentEnum;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: PaymentRepository::class)]
#[ORM\Table(name: "payments")]
class Payment
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\OneToOne(cascade: ['persist', 'remove'])]
    #[ORM\JoinColumn(name: "rent_id", referencedColumnName: "id", nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull(message: 'Rent cannot be null.')]
    private ?Rent $rent = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    #[Assert\NotNull(message: 'Payment date cannot be null.')]
    private ?\DateTime $payment_date = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank(message: 'Amount cannot be blank.')]
    #[Assert\Positive(message: 'Amount must be positive.')]
    private ?string $amount = null;

    #[ORM\Column(enumType: PaymentEnum::class)]
    #[Assert\NotNull(message: 'Payment method cannot be null.')]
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
