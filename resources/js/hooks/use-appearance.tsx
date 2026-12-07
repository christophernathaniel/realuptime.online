import { useSyncExternalStore } from 'react';

export type ResolvedAppearance = 'light' | 'dark';
export type Appearance = ResolvedAppearance | 'system';

export type UseAppearanceReturn = {
    readonly appearance: Appearance;
    readonly resolvedAppearance: ResolvedAppearance;
    readonly updateAppearance: (mode: Appearance) => void;
};

const listeners = new Set<() => void>();
let currentAppearance: Appearance = 'system';
let systemPreference: MediaQueryList | undefined;

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function resolvedAppearance(): ResolvedAppearance {
    if (currentAppearance === 'system')
        return systemPreference?.matches ? 'dark' : 'light';
    return currentAppearance;
}

function applyTheme() {
    const mode = resolvedAppearance();
    document.documentElement.classList.toggle('dark', mode === 'dark');
    document.documentElement.style.colorScheme = mode;
    listeners.forEach((listener) => listener());
}

function updateAppearance(mode: Appearance) {
    currentAppearance = mode;
    try {
        localStorage.setItem('appearance', mode);
    } catch {
        // Some browsers disable local storage while still allowing session cookies.
    }
    document.cookie = `appearance=${mode};path=/;max-age=31536000;SameSite=Lax`;
    applyTheme();
}

export function initializeTheme() {
    if (typeof window === 'undefined' || systemPreference) return;

    systemPreference = window.matchMedia('(prefers-color-scheme: dark)');
    let stored = document.documentElement.dataset.appearance;
    try {
        stored = localStorage.getItem('appearance') ?? stored;
    } catch {
        // The server supplied the saved appearance cookie on the document.
    }
    currentAppearance =
        stored === 'dark' || stored === 'light' ? stored : 'system';
    applyTheme();
    systemPreference.addEventListener('change', applyTheme);
}

export function useAppearance(): UseAppearanceReturn {
    const appearance = useSyncExternalStore(
        subscribe,
        () => currentAppearance,
        () => 'system' as const,
    );
    const resolved = useSyncExternalStore(
        subscribe,
        resolvedAppearance,
        () => 'light' as const,
    );
    return { appearance, resolvedAppearance: resolved, updateAppearance };
}
