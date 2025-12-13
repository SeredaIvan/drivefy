<?php

namespace App\Entity;

use App\Enum\CarStatus;
use App\Repository\CarRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;

#[ORM\Entity(repositoryClass: CarRepository::class)]
#[ORM\Table(name: "cars")]
#[UniqueEntity(fields: ['licensePlate'], message: 'This license plate is already registered.')]
class Car
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 50)]
    #[Assert\NotBlank(message: 'Brand cannot be blank.')]
    #[Assert\Length(max: 50)]
    private ?string $brand = null;

    #[ORM\Column(length: 50)]
    #[Assert\NotBlank(message: 'Model cannot be blank.')]
    #[Assert\Length(max: 50)]
    private ?string $model = null;

    #[ORM\Column(type: 'integer')]
    #[Assert\NotNull(message: 'Year cannot be null.')]
    #[Assert\Range(min: 1980, max: 2100, notInRangeMessage: 'Year must be between {{ min }} and current year.')]
    private ?int $year = null;

    #[ORM\Column(length: 20, unique: true)]
    #[Assert\NotBlank(message: 'License plate cannot be blank.')]
    #[Assert\Length(max: 20)]
    private ?string $licensePlate = null;

    #[ORM\ManyToOne(inversedBy: 'cars')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'RESTRICT')]
    #[Assert\NotNull(message: 'Car type cannot be null.')]
    private ?CarType $type = null;

    #[ORM\ManyToOne(inversedBy: 'cars')]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    private ?Branch $branch = null;

    #[ORM\Column(enumType: CarStatus::class)]
    private ?CarStatus $status = CarStatus::AVAILABLE;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank(message: 'Daily price cannot be blank.')]
    #[Assert\PositiveOrZero(message: 'Daily price must be zero or positive.')]
    private ?string $dailyPrice = null;

    /**
     * @var Collection<int, Rent>
     */
    #[ORM\OneToMany(targetEntity: Rent::class, mappedBy: 'car')]
    private Collection $rents;

    /**
     * @var Collection<int, MaintenanceRecord>
     */
    #[ORM\OneToMany(targetEntity: MaintenanceRecord::class, mappedBy: 'car', cascade: ['remove'], orphanRemoval: true)]
    private Collection $maintenanceRecords;

    /**
     * @var Collection<int, Review>
     */
    #[ORM\OneToMany(targetEntity: Review::class, mappedBy: 'car')]
    private Collection $reviews;
    #[ORM\OneToOne(mappedBy: 'car', targetEntity: Insurance::class, cascade: ['remove'], orphanRemoval: true)]
    private ?Insurance $insurance = null;



    public function __construct()
    {
        $this->rents = new ArrayCollection();
        $this->maintenanceRecords = new ArrayCollection();
        $this->reviews = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getBrand(): ?string
    {
        return $this->brand;
    }

    public function setBrand(string $brand): static
    {
        $this->brand = $brand;
        return $this;
    }

    public function getModel(): ?string
    {
        return $this->model;
    }

    public function setModel(string $model): static
    {
        $this->model = $model;
        return $this;
    }

    public function getYear(): ?int
    {
        return $this->year;
    }

    public function setYear(int $year): static
    {
        $this->year = $year;
        return $this;
    }

    public function getLicensePlate(): ?string
    {
        return $this->licensePlate;
    }

    public function setLicensePlate(string $licensePlate): static
    {
        $this->licensePlate = $licensePlate;
        return $this;
    }

    public function getType(): ?CarType
    {
        return $this->type;
    }

    public function setType(?CarType $type): static
    {
        $this->type = $type;
        return $this;
    }

    public function getBranch(): ?Branch
    {
        return $this->branch;
    }

    public function setBranch(?Branch $branch): static
    {
        $this->branch = $branch;
        return $this;
    }

    public function getStatus(): ?CarStatus
    {
        return $this->status;
    }

    public function setStatus(CarStatus $status): static
    {
        $this->status = $status;
        return $this;
    }

    public function getDailyPrice(): ?string
    {
        return $this->dailyPrice;
    }

    public function setDailyPrice(string $dailyPrice): static
    {
        $this->dailyPrice = $dailyPrice;
        return $this;
    }

    /**
     * @return Collection<int, Rent>
     */
    public function getRents(): Collection
    {
        return $this->rents;
    }

    public function addRent(Rent $rent): static
    {
        if (!$this->rents->contains($rent)) {
            $this->rents->add($rent);
            $rent->setCar($this);
        }

        return $this;
    }

    public function removeRent(Rent $rent): static
    {
        if ($this->rents->removeElement($rent)) {
            // set the owning side to null (unless already changed)
            if ($rent->getCar() === $this) {
                $rent->setCar(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, MaintenanceRecord>
     */
    public function getMaintenanceRecords(): Collection
    {
        return $this->maintenanceRecords;
    }

    public function addMaintenanceRecord(MaintenanceRecord $maintenanceRecord): static
    {
        if (!$this->maintenanceRecords->contains($maintenanceRecord)) {
            $this->maintenanceRecords->add($maintenanceRecord);
            $maintenanceRecord->setCar($this);
        }

        return $this;
    }

    public function removeMaintenanceRecord(MaintenanceRecord $maintenanceRecord): static
    {
        if ($this->maintenanceRecords->removeElement($maintenanceRecord)) {
            // set the owning side to null (unless already changed)
            if ($maintenanceRecord->getCar() === $this) {
                $maintenanceRecord->setCar(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, Review>
     */
    public function getReviews(): Collection
    {
        return $this->reviews;
    }

    public function addReview(Review $review): static
    {
        if (!$this->reviews->contains($review)) {
            $this->reviews->add($review);
            $review->setCar($this);
        }

        return $this;
    }

    public function removeReview(Review $review): static
    {
        if ($this->reviews->removeElement($review)) {
            // set the owning side to null (unless already changed)
            if ($review->getCar() === $this) {
                $review->setCar(null);
            }
        }

        return $this;
    }
    public function getInsurance(): ?Insurance
    {
        return $this->insurance;
    }

    public function setInsurance(?Insurance $insurance): static
    {
        $this->insurance = $insurance;
        if ($insurance && $insurance->getCar() !== $this) {
            $insurance->setCar($this);
        }
        return $this;
    }

}
