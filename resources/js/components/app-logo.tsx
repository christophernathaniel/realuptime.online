import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <span className="inline-flex items-center gap-2.5">
            <AppLogoIcon className="size-9 shrink-0" />
            <span className="font-brand text-xl leading-none font-bold tracking-[-0.055em]">
                RealUptime
            </span>
        </span>
    );
}
