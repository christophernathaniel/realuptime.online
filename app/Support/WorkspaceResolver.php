<?php

namespace App\Support;

use App\Models\User;
use App\Models\WorkspaceMembership;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class WorkspaceResolver
{
    protected const REQUEST_CURRENT_CACHE_KEY = 'workspace.current';

    public function current(Request $request): User
    {
        if ($request->attributes->has(self::REQUEST_CURRENT_CACHE_KEY)) {
            return $request->attributes->get(self::REQUEST_CURRENT_CACHE_KEY);
        }

        $user = $request->user();
        abort_unless($user !== null, 401);

        $selectedId = (int) $request->session()->get('workspace_owner_id', 0);
        $current = $selectedId ? ($this->accessibleWorkspace($user, $selectedId) ?? $user) : $user;

        if ($selectedId !== $current->id) {
            $request->session()->put('workspace_owner_id', $current->id);
        }

        $request->attributes->set(self::REQUEST_CURRENT_CACHE_KEY, $current);

        return $current;
    }

    /**
     * @return Collection<int, User>
     */
    public function availableFor(User $user): Collection
    {
        return User::query()
            ->whereIn('id', $this->joinedOwnerIds($user))
            ->where('id', '!=', $user->id)
            ->orderBy('name')
            ->get()
            ->prepend($user);
    }

    protected function joinedOwnerIds(User $user): Builder
    {
        return WorkspaceMembership::query()
            ->where('member_user_id', $user->id)
            ->whereNotNull('accepted_at')
            ->whereNull('revoked_at')
            ->select('owner_user_id');
    }

    protected function accessibleWorkspace(User $user, int $ownerId): ?User
    {
        return $ownerId === $user->id
            ? $user
            : User::query()->whereIn('id', $this->joinedOwnerIds($user))->find($ownerId);
    }

    public function canAccess(User $user, User|int $owner): bool
    {
        $ownerId = $owner instanceof User ? $owner->id : $owner;

        return $user->id === $ownerId || $this->joinedOwnerIds($user)->where('owner_user_id', $ownerId)->exists();
    }

    public function setCurrentWorkspace(Request $request, int $ownerId): User
    {
        $user = $request->user();
        abort_unless($user !== null, 401);
        $workspace = $this->accessibleWorkspace($user, $ownerId);
        abort_unless($workspace !== null, 403);

        $request->session()->put('workspace_owner_id', $ownerId);
        $request->attributes->set(self::REQUEST_CURRENT_CACHE_KEY, $workspace);

        return $workspace;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function share(Request $request): ?array
    {
        $user = $request->user();

        if (! $user) {
            return null;
        }

        $available = $this->availableFor($user);
        $current = $this->current($request);
        $plan = $current->membershipPlan();

        return [
            'current' => [
                'id' => $current->id,
                'name' => $current->name,
                'email' => $current->email,
                'isPersonal' => $current->id === $user->id,
                'membership' => [
                    'plan' => $plan->value,
                    'planLabel' => $plan->label(),
                    'priceLabel' => $plan->priceLabel(),
                    'monitorLimit' => $current->monitorLimit(),
                    'monitorLimitLabel' => (string) $current->monitorLimit(),
                    'monitorCount' => $current->monitors()->count(),
                    'minimumIntervalLabel' => $this->intervalLabel($current->minimumMonitorIntervalSeconds()),
                    'advancedFeaturesUnlocked' => $current->allowsAdvancedWorkspaceFeatures(),
                    'manageUrl' => $current->id === $user->id ? route('membership.show') : null,
                ],
            ],
            'available' => $available->map(fn (User $workspace) => [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'email' => $workspace->email,
                'isPersonal' => $workspace->id === $user->id,
            ])->all(),
        ];
    }

    protected function intervalLabel(int $seconds): string
    {
        [$value, $unit] = match (true) {
            $seconds < 60 => [$seconds, 'second'],
            $seconds < 3600 => [(int) round($seconds / 60), 'minute'],
            default => [(int) round($seconds / 3600), 'hour'],
        };

        return $value.' '.$unit.($value === 1 ? '' : 's');
    }
}
