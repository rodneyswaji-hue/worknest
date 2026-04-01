<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeavePolicy extends Model
{
    use HasUuids;

    protected $fillable = [
        'tenant_id',
        'leave_type_id',
        'days_allowed',
        'carry_over_days',
        'accrual_type',
    ];

    protected $casts = [
        'days_allowed' => 'integer',
        'carry_over_days' => 'integer',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function leaveType(): BelongsTo
    {
        return $this->belongsTo(LeaveType::class);
    }
}
