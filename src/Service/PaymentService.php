<?php

namespace App\Service;

use App\Entity\Payment;
use App\Entity\Rent;
use App\Enum\PaymentEnum;
use Doctrine\DBAL\Exception\ForeignKeyConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;

class PaymentService
{
    public function __construct(private readonly EntityManagerInterface $em) {}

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

        $payment = (new Payment())
            ->setRent($rent)
            ->setPaymentDate($paymentDate)
            ->setAmount($amount)
            ->setMethod($method);

        $this->em->persist($payment);
        $this->em->flush();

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

    public function updatePayment(
        Payment $payment,
        \DateTime $paymentDate,
        string $amount,
        PaymentEnum $method
    ): Payment
    {
        $payment
            ->setPaymentDate($paymentDate)
            ->setAmount($amount)
            ->setMethod($method);

        $this->em->flush();

        return $payment;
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
