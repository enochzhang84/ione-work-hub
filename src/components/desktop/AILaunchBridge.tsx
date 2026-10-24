import { useEffect } from 'react';
import { useAIAssistant } from '@/hooks/use-ai-assistant';
import { useAppLauncher } from '@/hooks/use-app-launcher';

/** The account-shared chat lives above the desktop; attach only the desktop's real launcher. */
export function AILaunchBridge() {
  const ai = useAIAssistant();
  const launcher = useAppLauncher();
  useEffect(() => ai.attachAppLauncher(target => launcher?.launchVerified?.(target) ?? Promise.resolve({ result: 'unavailable', windowId: null })), [ai.attachAppLauncher, launcher]);
  return null;
}