/** IANA validation shared by server-side time selection; missing/invalid zones are not local UTC. */
export function validAITimezone(input: unknown): string | null {
  if (typeof input !== 'string' || !input.trim() || input.length > 64) return null;
  try { return new Intl.DateTimeFormat('en-US', { timeZone: input.trim() }).resolvedOptions().timeZone; }
  catch { return null; }
}

export function selectAITimezone(saved: unknown, browser: unknown) {
  const preferred = validAITimezone(saved);
  if (preferred) return { timezone: preferred, source: 'saved' as const };
  const local = validAITimezone(browser);
  return local ? { timezone: local, source: 'browser' as const } : { timezone: 'UTC', source: 'fallback' as const };
}

/** Require a fresh clock call only on direct clock/date questions; continuation steps return to auto. */
export function requiresCurrentDatetime(text: string): boolean {
  const question = text.trim().replace(/[。！？?!.]+$/u, '').trim();
  return /^(?:(?:请|麻烦|再|请再|再请)?(?:告诉我|查一下|看看|看一下)?(?:现在|当前|今天)(?:的)?(?:时间|日期|几点(?:了)?|是?几号|是?星期几|是?周几|是?什么日期)|(?:再|请再)告诉我现在的时间|你可以看看系统的时间)$/u.test(question)
    || /^(?:what(?:'s| is) (?:the )?(?:current time|time(?: now)?|date(?: today)?)|what time is it(?: now)?|what day (?:is it|is today)|tell me (?:the )?(?:current time|time(?: again)?))$/i.test(question);
}

export function datetimeToolChoice(required: boolean, stepNumber: number) {
  return required && stepNumber === 0 ? { type: 'tool' as const, toolName: 'get_system_datetime' } : 'auto' as const;
}