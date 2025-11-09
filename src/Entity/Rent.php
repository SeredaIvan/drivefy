<?php

namespace App\Entity;

use App\Enum\RentStatus;
use App\Repository\RentRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: RentRepository::class)]
class Rent
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'rents')]
    private ?Client $client_id = null;

    #[ORM\ManyToOne(inversedBy: 'rents')]
    private ?Car $car_id = null;

    #[ORM\ManyToOne(inversedBy: 'rents')]
    private ?Employee $employee_id = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    private ?\DateTime $start_date = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    private ?\DateTime $end_date = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 0)]
    private ?string $total_amount = null;

    #[ORM\Column(enumType: RentStatus::class)]
    private ?RentStatus $status = null;

    /**
     * @var Collection<int, Fine>
     */
    #[ORM\OneToMany(targetEntity: Fine::class, mappedBy: 'rent_id')]
    private Collection $fines;

    public function __construct()
    {
        $this->fines = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getClientId(): ?Client
    {
        return $this->client_id;
    }

    public function setClientId(?Client $client_id): static
    {
        $this->client_id = $client_id;

        return $this;
    }

    public function getCarId(): ?Car
    {
        return $this->car_id;
    }

    public function setCarId(?Car $car_id): static
    {
        $this->car_id = $car_id;

        return $this;
    }

    public function getEmployeeId(): ?Employee
    {
        return $this->employee_id;
    }

    public function setEmployeeId(?Employee $employee_id): static
    {
        $this->employee_id = $employee_id;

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
            $fine->setRentId($this);
        }

        return $this;
    }

    public function removeFine(Fine $fine): static
    {
        if ($this->fines->removeElement($fine)) {
            // set the owning side to null (unless already changed)
            if ($fine->getRentId() === $this) {
                $fine->setRentId(null);
            }
        }

        return $this;
    }
}
