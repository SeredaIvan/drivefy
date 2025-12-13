<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use App\Repository\CarTypeRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;

#[ApiResource(
    operations: [
        new GetCollection(),
        new Post(denormalizationContext: ['groups' => ['cartype:write']]),
        new Get(),
        new Put(denormalizationContext: ['groups' => ['cartype:write']]),
        new Delete()
    ],
    normalizationContext: ['groups' => ['cartype:read']],
    denormalizationContext: ['groups' => ['cartype:write']],
    paginationEnabled: false
)]
#[ORM\Entity(repositoryClass: CarTypeRepository::class)]
#[ORM\Table(name: "car_types")]
#[UniqueEntity(fields: ['name'], message: 'This car type name already exists.')]
class CarType
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['cartype:read', 'cartype:write', 'car:item', 'car:list'])]
    private ?int $id = null;

    #[ORM\Column(length: 50, unique: true)]
    #[Assert\NotBlank(message: 'Car type name cannot be blank.')]
    #[Assert\Length(min: 1, max: 50, minMessage: 'Car type name must be at least {{ limit }} characters.', maxMessage: 'Car type name cannot exceed {{ limit }} characters.')]
    #[Groups(['cartype:read', 'cartype:write', 'car:item', 'car:list'])]
    private ?string $name = null;

    /**
     * @var Collection<int, Car>
     */
    #[ORM\OneToMany(targetEntity: Car::class, mappedBy: 'type')]
    private Collection $cars;

    public function __construct()
    {
        $this->cars = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name = $name;

        return $this;
    }

    /**
     * @return Collection<int, Car>
     */
    public function getCars(): Collection
    {
        return $this->cars;
    }

    public function addCar(Car $car): static
    {
        if (!$this->cars->contains($car)) {
            $this->cars->add($car);
            $car->setType($this);
        }

        return $this;
    }

    public function removeCar(Car $car): static
    {
        if ($this->cars->removeElement($car)) {
            // set the owning side to null (unless already changed)
            if ($car->getType() === $this) {
                $car->setType(null);
            }
        }

        return $this;
    }
}
