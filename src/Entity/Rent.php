<?php

namespace App\Entity;

use App\Enum\RentStatus;
use App\Repository\RentRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: RentRepository::class)]
#[ORM\Table(name: "rents")]
class Rent
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'rents')]
    #[ORM\JoinColumn(name: "client_id", referencedColumnName: "id", nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull(message: 'Client cannot be null.')]
    private ?Client $client = null;

    #[ORM\ManyToOne(inversedBy: 'rents')]
    #[ORM\JoinColumn(name: "car_id", referencedColumnName: "id", nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull(message: 'Car cannot be null.')]
    private ?Car $car = null;

    #[ORM\ManyToOne(inversedBy: 'rents')]
    #[ORM\JoinColumn(name: "employee_id", referencedColumnName: "id", nullable: true, onDelete: 'SET NULL')]
    private ?Employee $employee = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    #[Assert\NotNull(message: 'Start date cannot be null.')]
    private ?\DateTime $start_date = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    #[Assert\NotNull(message: 'End date cannot be null.')]
    #[Assert\GreaterThanOrEqual(propertyPath: 'start_date', message: 'End date must be greater than or equal to start date.')]
    private ?\DateTime $end_date = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank(message: 'Total amount cannot be blank.')]
    #[Assert\PositiveOrZero(message: 'Total amount must be zero or positive.')]
    private ?string $total_amount = null;

    #[ORM\Column(enumType: RentStatus::class)]
    #[Assert\NotNull(message: 'Status cannot be null.')]
    private ?RentStatus $status = null;

    /**
     * @var Collection<int, Fine>
     */
    #[ORM\OneToMany(targetEntity: Fine::class, mappedBy: 'rent')]
    private Collection $fines;
    /**
     * @var Collection<int, Payment>
     */
    #[ORM\OneToOne(targetEntity: Payment::class, mappedBy: 'rent', cascade: ['persist', 'remove'])]
    private ?Payment $payment = null;
    public function __construct()
    {
        $this->fines = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getClient(): ?Client
    {
        return $this->client;
    }

    public function setClient(?Client $client): static
    {
        $this->client = $client;
        return $this;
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

    public function getEmployee(): ?Employee
    {
        return $this->employee;
    }

    public function setEmployee(?Employee $employee): static
    {
        $this->employee = $employee;
        return $this;
    }

    public function getStartDate(): ?\DateTime
    {
        return $this->start_date;
    }

    public function setStartDate(\DateTime $start_date): static
    {
        $this->start_date = $start_date;
        return $this;
    }

    public function getEndDate(): ?\DateTime
    {
        return $this->end_date;
    }

    public function setEndDate(\DateTime $end_date): static
    {
        $this->end_date = $end_date;
        return $this;
    }

    public function getTotalAmount(): ?string
    {
        return $this->total_amount;
    }

    public function setTotalAmount(string $total_amount): static
    {
        $this->total_amount = $total_amount;
        return $this;
    }

    public function getStatus(): ?RentStatus
    {
        return $this->status;
    }

    public function setStatus(RentStatus $status): static
    {
        $this->status = $status;
        return $this;
    }

    /**
     * @return Collection<int, Fine>
     */
    public function getFines(): Collection
    {
        return $this->fines;
    }

    public function addFine(Fine $fine): static
    {
        if (!$this->fines->contains($fine)) {
            $this->fines->add($fine);
            $fine->setRent($this);
        }
        return $this;
    }

    public function removeFine(Fine $fine): static
    {
        if ($this->fines->removeElement($fine)) {
            if ($fine->getRent() === $this) {
                $fine->setRent(null);
            }
        }
        return $this;
    }
    public function getPayment(): ?Payment
    {
        return $this->payment;
    }

    public function setPayment(?Payment $payment): static
    {
        $this->payment = $payment;

        if ($payment && $payment->getRent() !== $this) {
            $payment->setRent($this);
        }

        return $this;
    }
}
