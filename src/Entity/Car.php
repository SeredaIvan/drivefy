<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Doctrine\Orm\Filter\RangeFilter;
use ApiPlatform\Metadata\ApiFilter;
use App\Enum\CarStatus;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ApiResource(
    operations: [
        new GetCollection(
            normalizationContext: ['groups' => ['get:collection:test']]
        ),
        new Post(
            normalizationContext: ['groups' => ['get:item:test']],
            denormalizationContext: ['groups' => ['post:collection:test']]
        ),
        new Get(
            normalizationContext: ['groups' => ['get:item:test']]
        ),
        new Patch(
            normalizationContext: ['groups' => ['get:item:test']],
            denormalizationContext: ['groups' => ['patch:item:test']]
        ),
        new Delete()
    ]
)]
#[ApiResource(
    operations: [
        new GetCollection(normalizationContext: ['groups' => ['car:list']]),
        new Post(normalizationContext: ['groups' => ['car:item']], denormalizationContext: ['groups' => ['car:write']]),
        new Get(normalizationContext: ['groups' => ['car:item']]),
        new Patch(normalizationContext: ['groups' => ['car:item']], denormalizationContext: ['groups' => ['car:write']]),
        new Delete()
    ],
    order: ['id' => 'DESC'],
    paginationEnabled: true,
)]
#[ApiFilter(SearchFilter::class, properties: [
    'brand' => 'partial',
    'model' => 'partial',
    'licensePlate' => 'partial',
    'status' => 'exact',
    'type' => 'exact',
    'branch' => 'exact'
])]
#[ApiFilter(RangeFilter::class, properties: ['year'])]
class Car
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    #[ORM\GeneratedValue(strategy: 'CUSTOM')]
    #[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
    #[Groups(['car:list', 'car:item'])]
    private ?Uuid $id = null;

    #[ORM\Column(length: 255)]
    #[Groups(['car:list', 'car:item', 'car:write'])]
    private ?string $brand = null;

    #[ORM\Column(length: 255)]
    #[Groups(['car:list', 'car:item', 'car:write'])]
    private ?string $model = null;

    #[ORM\Column]
    #[Groups(['car:list', 'car:item', 'car:write'])]
    private ?int $year = null;

    #[ORM\Column(length: 20)]
    #[Groups(['car:list', 'car:item', 'car:write'])]
    private ?string $licensePlate = null;

    #[ORM\ManyToOne(targetEntity: CarType::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['car:list', 'car:item', 'car:write'])]
    private ?CarType $type = null;

    #[ORM\ManyToOne(targetEntity: Branch::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['car:list', 'car:item', 'car:write'])]
    private ?Branch $branch = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Groups(['car:list', 'car:item', 'car:write'])]
    private ?string $dailyPrice = null;

    #[ORM\Column(length: 20)]
    #[Groups(['car:list', 'car:item', 'car:write'])]
    private ?CarStatus $status = null;

    public function getId(): ?Uuid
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

    public function getDailyPrice(): ?string
    {
        return $this->dailyPrice;
    }

    public function setDailyPrice(string $dailyPrice): static
    {
        $this->dailyPrice = $dailyPrice;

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
}
