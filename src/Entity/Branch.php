<?php

namespace App\Entity;

use App\Repository\BranchRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: BranchRepository::class)]
#[ORM\Table(name: "branches")]
class Branch
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['branch:list', 'branch:item'])]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    #[Groups(['branch:list', 'branch:item'])]
    #[Assert\NotBlank(message: 'Branch name cannot be blank.')]
    #[Assert\Length(max: 100)]
    private ?string $name = null;

    #[ORM\Column(length: 255)]
    #[Groups(['branch:item'])]
    #[Assert\NotBlank(message: 'Address cannot be blank.')]
    #[Assert\Length(max: 255)]
    private ?string $address = null;

    #[ORM\Column(length: 20)]
    #[Groups(['branch:item'])]
    #[Assert\NotBlank(message: 'Phone cannot be blank.')]
    #[Assert\Length(max: 20)]
    private ?string $phone = null;

    #[ORM\OneToMany(mappedBy: 'branch', targetEntity: Employee::class)]
    #[Groups(['branch:item'])]
    private Collection $employees;

    public function __construct()
    {
        $this->employees = new ArrayCollection();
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

    public function getAddress(): ?string
    {
        return $this->address;
    }

    public function setAddress(string $address): static
    {
        $this->address = $address;
        return $this;
    }

    public function getPhone(): ?string
    {
        return $this->phone;
    }

    public function setPhone(string $phone): static
    {
        $this->phone = $phone;
        return $this;
    }

    public function getEmployees(): Collection
    {
        return $this->employees;
    }

    public function addEmployee(Employee $employee): static
    {
        if (!$this->employees->contains($employee)) {
            $this->employees->add($employee);
            $employee->setBranch($this);
        }

        return $this;
    }

    public function removeEmployee(Employee $employee): static
    {
        if ($this->employees->removeElement($employee)) {
            if ($employee->getBranch() === $this) {
                $employee->setBranch(null);
            }
        }

        return $this;
    }
}
