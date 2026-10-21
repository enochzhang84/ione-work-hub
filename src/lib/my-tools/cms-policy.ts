export const CMS_KINDS = {
  page: 'lioneapps.my-tools.page',
  category: 'lioneapps.my-tools.category',
  item: 'lioneapps.my-tools.item',
} as const;

export function belongsToMyToolsRecord(record: { user_id: string; kind: string }, userId: string) {
  return record.user_id === userId && Object.values(CMS_KINDS).some(kind => kind === record.kind);
}