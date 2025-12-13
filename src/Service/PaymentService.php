<?php

namespace App\Service;

use App\Entity\Payment;
use App\Entity\Rent;
use App\Enum\PaymentEnum;
use Doctrine\DBAL\Exception\ForeignKeyConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;

class PaymentService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private RequestCheckerService $requestCheckerService
    ) {}

    public function createPayment(
        Rent $rent,
        \DateTime $paymentDate,
        string $amount,
        PaymentEnum $method
    ): Payment
    {
        $existing = $this->em->getRepository(Payment::class)
            ->findOneBy(['rent' => $rent]);

        if ($existing) {
            throw new \RuntimeException("Payment already exists for this rent");
        }

        $payment = $this->createPaymentObject($rent, $paymentDate, $amount, $method);
        
        $this->requestCheckerService->validateRequestDataByConstraints($payment);
        
        $this->em->persist($payment);

        return $payment;
    }

    private function createPaymentObject(
        Rent $rent,
        \DateTime $paymentDate,
        string $amount,
        PaymentEnum $method
    ): Payment {
        $payment = (new Payment())
            ->setRent($rent)
            ->setPaymentDate($paymentDate)
            ->setAmount($amount)
            ->setMethod($method);

        return $payment;
    }

    public function getAllPayments(): array
    {
        return $this->em->getRepository(Payment::class)->findAll();
    }

    public function getPaymentById(int $id): ?Payment
    {
        return $this->em->getRepository(Payment::class)->find($id);
    }

    public function updatePayment(Payment $payment, array $data): void
    {
        foreach ($data as $key => $value) {
            $method = 'set' . ucfirst(strtolower($key));
            if (!method_exists($payment, $method)) {
                continue;
            }
            $payment->$method($value);
        }

        $this->requestCheckerService->validateRequestDataByConstraints($payment);
    }

    public function deletePayment(Payment $payment): void
    {
        try {
            $this->em->remove($payment);
            $this->em->flush();
        } catch (ForeignKeyConstraintViolationException $e) {
            throw new \RuntimeException('Неможливо видалити платіж, тому що він використовується в інших записах.');
        }
    }
}
