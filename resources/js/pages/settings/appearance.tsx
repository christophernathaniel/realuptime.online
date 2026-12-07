import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import { PageCard } from '@/components/monitoring/page-card';
import MonitoringLayout from '@/layouts/monitoring-layout';
import SettingsLayout from '@/layouts/settings/layout';

export default function Appearance() {
    return (
        <MonitoringLayout>
            <Head title="Appearance settings" />

            <SettingsLayout
                title="Appearance"
                description="Choose a colour scheme for this device."
            >
                <PageCard className="p-5 sm:p-7">
                    <div className="space-y-6">
                        <div>
                            <h2 className="font-ui text-lg font-semibold text-foreground">
                                Theme preference
                            </h2>
                        </div>

                        <AppearanceTabs />
                    </div>
                </PageCard>
            </SettingsLayout>
        </MonitoringLayout>
    );
}
