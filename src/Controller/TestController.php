<?php

namespace App\Controller;

use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/tasks')]
class TestController
{
    private array $tasks = [
        1 => ['id' => 1, 'title' => 'Buy milk', 'done' => false],
        2 => ['id' => 2, 'title' => 'Read book', 'done' => true],
    ];

    #[Route('', name: 'task_index', methods: ['GET'])]
    public function index(): JsonResponse
    {
        return new JsonResponse(array_values($this->tasks));
    }

    #[Route('/{id}', name: 'task_show', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        if (!isset($this->tasks[$id])) {
            return new JsonResponse(['error' => 'Task not found'], 404);
        }

        return new JsonResponse($this->tasks[$id]);
    }

    #[Route('', name: 'task_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $id = max(array_keys($this->tasks)) + 1;

        $task = [
            'id' => $id,
            'title' => $data['title'] ?? 'Untitled',
            'done' => $data['done'] ?? false,
        ];

        $this->tasks[$id] = $task;

        return new JsonResponse($task, 201);
    }

    #[Route('/{id}', name: 'task_update', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        if (!isset($this->tasks[$id])) {
            return new JsonResponse(['error' => 'Task not found'], 404);
        }

        $data = json_decode($request->getContent(), true);
        $this->tasks[$id]['title'] = $data['title'] ?? $this->tasks[$id]['title'];
        $this->tasks[$id]['done'] = $data['done'] ?? $this->tasks[$id]['done'];

        return new JsonResponse($this->tasks[$id]);
    }

    #[Route('/{id}', name: 'task_delete', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        if (!isset($this->tasks[$id])) {
            return new JsonResponse(['error' => 'Task not found'], 404);
        }

        unset($this->tasks[$id]);
        return new JsonResponse(null, 204);
    }
}
