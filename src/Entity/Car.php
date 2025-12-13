<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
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
class Car
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    #[ORM\GeneratedValue(strategy: 'CUSTOM')]
    #[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
    #[Groups([
        'get:collection:test',
        'get:item:test'
    ])]
    private ?Uuid $id = null;

    #[ORM\Column(length: 255)]
    #[Groups([
        'get:collection:test',
        'get:item:test',
        'post:collection:test',
        'patch:item:test'
    ])]
    private ?string $name = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Groups([
        'get:collection:test',
        'get:item:test',
        'post:collection:test',
        'patch:item:test'
    ])]
    private ?string $price = null;

    public function getId(): ?Uuid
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

    public function getPrice(): ?string
    {
        return $this->price;
    }

    public function setPrice(string $price): static
    {
        $this->price = $price;

        return $this;
    }
}
