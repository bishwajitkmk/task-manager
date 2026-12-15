<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $filter = $request->validate([
            'status' =>['nullable', Rule::enum(TaskStatus::class)],
            'category_id'=>['nullable', 'exists:categories,id', 'integer'],
        ]);

        $tasks = Task::with('category')
            ->when($filter['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->when($filter['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', $id))
            ->latest()
            ->get();

        $counts = Task::selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return TaskResource::collection($tasks)
            ->additional([
                'message' =>'Tasks retrieved successfully', 
                'meta'=>['counts'=> [
                    'total' => $counts->sum(),
                    'pending' => $counts['pending'] ?? 0,
                    'in_progress' => $counts['in_progress'] ?? 0,
                    'completed' => $counts['completed'] ?? 0,
                ]],
            ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTaskRequest $request)
    {
        $task = Task::create($request->validated())->load('category');

        return (new TaskResource($task))
            ->additional(['message'=>'Task created successfully'])
            ->response()
            ->setStatusCode(201);
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTaskRequest $request, Task $task)
    {
        $task->update($request->validated());
        return (new TaskResource($task->load('category')))
            ->additional(['message'=>'Task updated successfully']);
    }

    /**
     * Delete the specified resource from storage.
     */
    public function destroy(Task $task)
    {
        $task->delete();
        return response()->json(['message'=>'Task deleted successfully']);
    }
}
