export type InterruptedAIStatus = 'stopped' | 'failed';

/** All stream exits share this promise: persist exactly once, then release even if persistence fails. */
export function createAIFinalizer(
  markInterrupted: (status: InterruptedAIStatus) => Promise<void>,
  release: () => Promise<void>,
) {
  let pending: Promise<void> | undefined;
  return (status: InterruptedAIStatus, persist?: () => Promise<void>) => {
    pending ??= (async () => {
      try {
        if (persist) await persist();
        else await markInterrupted(status);
      } finally {
        await release();
      }
    })();
    return pending;
  };
}