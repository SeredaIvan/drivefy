<?php

namespace App\Entity;

use App\Repository\PaymentRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: PaymentRepository::class)]
class Payment
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\OneToOne(cascade: ['persist', 'remove'])]
    private ?Rent $rent_id = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    private ?\DateTime $payment_date = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 0)]
    private ?string $amount = null;

    #[ORM\Column(enumType: \PaymentEnum::class)]
    private ?\PaymentEnum $method = null;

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

    public function getMethod(): ?\PaymentEnum
    {
        return $this->method;
    }

    public function setMethod(\PaymentEnum $method): static
    {
        $this->method = $method;

        return $this;
    }
}
