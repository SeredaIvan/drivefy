<?php

namespace App\Controller;

use App\Entity\Rent;
use App\Entity\Payment;
use App\Repository\PaymentRepository;
use App\Service\PaymentService;
use App\Service\RequestCheckerService;
use Doctrine\ORM\EntityManagerInterface;
use App\Enum\PaymentEnum;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\HttpFoundation\Response;

#[Route('/payments')]
#[IsGranted('IS_AUTHENTICATED_FULLY')]
class PaymentController extends AbstractController
{
    public function __construct(
        private readonly PaymentService $paymentService,
        private readonly RequestCheckerService $requestCheckerService,
        private readonly EntityManagerInterface $em,
        private readonly PaymentRepository $paymentRepository,
    ) {}

    #[Route('', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $this->requestCheckerService->check($data, ['rent_id', 'payment_date', 'amount', 'method']);

        $rent = $this->em->getRepository(Rent::class)->find($data['rent_id']);
        if (!$rent) {
            return $this->json(['errors' => ['Rent not found']], 404);
        }

        try {
            $payment = $this->paymentService->createPayment(
                $rent,
                new \DateTime($data['payment_date']),
                $data['amount'],
                PaymentEnum::from($data['method'])
            );
            $this->em->flush();
        } catch (\RuntimeException $e) {
            return $this->json(['errors' => [$e->getMessage()]], 409);
        }

        return $this->json(['id' => $payment->getId()], 201);
    }

    #[Route('', methods: ['GET'])]
    #[IsGranted('ROLE_EMPLOYEE')]
    public function list(): JsonResponse
    {
        $payments = $this->paymentService->getAllPayments();
        return $this->json(array_map([$this, 'serializePayment'], $payments));
    }

    #[Route('/{id}', methods: ['GET'])]
    public function get(int $id): JsonResponse
    {
        $payment = $this->paymentService->getPaymentById($id);

        if (!$payment) {
            return $this->json(['error' => 'Payment not found'], 404);
        }

        return $this->json($this->serializePayment($payment));
    }

    #[Route('/{id}', methods: ['DELETE'])]
    #[IsGranted('ROLE_EMPLOYEE')]
    public function delete(int $id): Response
    {
        $payment = $this->paymentRepository->find($id);

        if (!$payment) {
            return $this->json(['error' => 'Payment not found'], 404);
        }

        try {
            $this->paymentService->deletePayment($payment);
        } catch (\RuntimeException $e) {
            return $this->json([
                'error' => $e->getMessage(),
            ], 409);
        }

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }

    private function serializePayment(Payment $payment): array
    {
        return [
            'id' => $payment->getId(),
            'rent_id' => $payment->getRent()?->getId(),
            'payment_date' => $payment->getPaymentDate()?->format('Y-m-d'),
            'amount' => $payment->getAmount(),
            'method' => $payment->getMethod()?->value,
        ];
    }
}
