const appName = import.meta.env.VITE_APP_NAME || 'RealUptime';

export function pageTitle(title: string): string {
    if (!title) return appName;
    return title.includes(appName) ? title : `${title} | ${appName}`;
}
