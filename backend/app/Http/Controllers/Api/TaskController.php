<?php

namespace App\Http\Controllers\Api;

use App\Enums\TaskStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'status'      => ['nullable', Rule::enum(TaskStatus::class)],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
        ]);

        $tasks = Task::with('category')
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['category_id'] ?? null, fn ($query, $id) => $query->where('category_id', $id))
            ->latest()
            ->get();

        $counts = Task::selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return TaskResource::collection($tasks)->additional([
            'message' => 'Tasks retrieved successfully.',
            'meta'    => [
                'counts' => [
                    'total'       => (int) $counts->sum(),
                    'pending'     => (int) ($counts['pending'] ?? 0),
                    'in_progress' => (int) ($counts['in_progress'] ?? 0),
                    'completed'   => (int) ($counts['completed'] ?? 0),
                ],
            ],
        ]);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = Task::create($request->validated())->load('category');

        return (new TaskResource($task))
            ->additional(['message' => 'Task created successfully.'])
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateTaskRequest $request, Task $task)
    {
        $task->update($request->validated());

        return (new TaskResource($task->load('category')))
            ->additional(['message' => 'Task updated successfully.']);
    }

    public function destroy(Task $task): JsonResponse
    {
        $task->delete();

        return response()->json(['message' => 'Task deleted successfully.']);
    }
}