<?php

namespace App\Models;

use App\Enums\TaskStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    /** @use HasFactory<\Database\Factories\TaskFactory> */
    use HasFactory;

    protected $attributes = [
        'status' => TaskStatus::Pending->value,
    ];

    protected $fillable = ['category_id', 'title', 'description', 'status', 'due_date'];

    protected function casts(): array
    {
        return [
            'status'   => TaskStatus::class,
            'due_date' => 'date',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}