import { expect, test } from 'bun:test';
import { desktopPreferences, exportSettings, parseSettingsImport, validateWallpaperFile, rotationPick, formatClock, DEFAULT_DESKTOP } from '../src/lib/desktop/preferences';
test('wallpaper upload accepts JPG/PNG/WebP up to 10MB only', () => {
  expect(validateWallpaperFile({ type: 'image/webp', size: 10 * 1024 * 1024 })).toBeNull();
  expect(validateWallpaperFile({ type: 'image/png', size: 10 * 1024 * 1024 + 1 })).toBe('size');
  expect(validateWallpaperFile({ type: 'image/gif', size: 10 })).toBe('type');
});
test('settings import requires the desktop-settings type and version 1', () => {
  expect(parseSettingsImport('nope').ok).toBe(false);
  expect(parseSettingsImport(JSON.stringify({ type: 'desktop-settings', version: 2, settings: {} }))).toEqual({ ok: false, error: 'unsupported-version' });
  const r = parseSettingsImport(JSON.stringify(exportSettings({ ...DEFAULT_DESKTOP, dockPosition: 'left' })));
  expect(r.ok && r.settings.dockPosition).toBe('left');
});
test('export carries only display settings, no dock pins or tokens', () => {
  const out = exportSettings(desktopPreferences({ dock: { pins: [1] }, access_token: 'x' }));
  expect(Object.keys(out.settings)).not.toContain('dock');
  expect(JSON.stringify(out)).not.toContain('access_token');
});
test('auto-rotation picks only from the allowed set and is off by default', () => {
  expect(rotationPick(['alpine', 'glass'], 'off', 0)).toBeNull();
  expect(rotationPick(['alpine', 'glass'], 'hourly', 3600000)).toBe('glass');
  expect(rotationPick(['alpine', 'glass'], 'daily', 86400000 * 2)).toBe('alpine');
});
test('clock honours 12/24 hour and ISO date', () => {
  const d = new Date(2026, 9, 22, 21, 5, 9);
  expect(formatClock(d, { clock: '24', seconds: true, dateFormat: 'iso' }, 'en').time).toBe('21:05:09');
  expect(formatClock(d, { clock: '12', seconds: false, dateFormat: 'iso' }, 'en').time).toMatch(/09:05\sPM/);
  expect(formatClock(d, { clock: '24', seconds: false, dateFormat: 'iso' }, 'en').date).toBe('2026-10-22');
});
