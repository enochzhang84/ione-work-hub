import { createContext, useContext, type ReactNode } from 'react';
import type { DockSource, DockTarget } from '@/lib/desktop/dock-policy';
import type { AppLaunchResult } from '@/lib/ai/app-registry';

export type AppLauncher = { launchRoute: (route: string, details?: { name?: string; icon?: string | null; explicitAdmin?: boolean; source?: DockSource }) => boolean; launch: (target: DockTarget) => void; launchVerified?: (target: DockTarget) => Promise<AppLaunchResult> };
const AppLauncherContext = createContext<AppLauncher | null>(null);
export const useAppLauncher = () => useContext(AppLauncherContext);
export function AppLauncherProvider({ value, children }: { value: AppLauncher; children: ReactNode }) {
  return <AppLauncherContext.Provider value={value}>{children}</AppLauncherContext.Provider>;
}