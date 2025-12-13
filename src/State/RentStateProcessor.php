<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\Rent;
use App\Service\CarService;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

class RentStateProcessor implements ProcessorInterface
{
    public function __construct(
        #[Autowire(service: 'api_platform.doctrine.orm.state.persist_processor')]
        private ProcessorInterface $persistProcessor,
        private CarService $carService
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = [])
    {
        if ($data instanceof Rent) {
            // Logic to update car status
            if ($data->getCar()) {
                $this->carService->rentCar($data->getCar());
            }
        }

        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}
