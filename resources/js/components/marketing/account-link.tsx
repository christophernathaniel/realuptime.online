import { Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Auth } from '@/types/auth';

export function AccountLink({
    className,
    label = 'Start monitoring',
    membership = false,
}: {
    className?: string;
    label?: string;
    membership?: boolean;
}) {
    const { auth, canRegister = true } = usePage<{
        auth: Auth;
        canRegister?: boolean;
    }>().props;
    let href = canRegister ? '/register' : '/login';
    let text = canRegister ? label : 'Sign in';

    if (auth.user) {
        href = membership ? '/settings/membership' : '/dashboard';
        text = membership ? 'Manage membership' : 'Open dashboard';
    }

    return (
        <Link href={href} className={cn('marketing-button', className)}>
            {text}
            <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
    );
}
