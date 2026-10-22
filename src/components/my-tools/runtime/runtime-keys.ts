/** Exact supported keys from the preserved upstream configurations; no browser-module imports in dispatch. */
export const IMAGE_KEYS = ['compress','resize','png-to-jpg','jpg-to-png','jpg-to-webp','webp-to-jpg','crop','watermark','ico','qrcode','id-photo','barcode'] as const;
export const PDF_KEYS = ['merge','split','compress','to-jpg','from-jpg','delete-pages','rotate'] as const;
export const CURRENCY_KEYS = ['usd-cny','usd-twd','usd-hkd','eur-usd','universal'] as const;
export const TEXT_KEYS=['text-word-count','text-case','text-tw-cn','text-dedupe','text-base64','text-url','text-html','text-md5','text-sha256','text-sort','text-compare','text-md-to-html'] as const;
export const DEV_KEYS=['dev-json-format','dev-json-validate','dev-yaml-to-json','dev-json-to-yaml','dev-csv-to-json','dev-xml-format','dev-sql-format','dev-regex-test','dev-cron-parse','dev-http-status','dev-uuid','dev-jwt-decode','dev-hex-rgb'] as const;
export const TIME_KEYS=['time-world-clock','time-timezone','time-unix','time-date-diff','time-age','time-countdown','time-workdays'] as const;
export const SIMPLE_KEYS=['usa-payroll-tax','usa-zip','usa-state-abbr','nas-backup-plan','sp-steps-distance','sp-badminton','sp-tennis'] as const;