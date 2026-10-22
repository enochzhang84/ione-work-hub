/** Public login-return destination is deliberately limited to this exam entry. */
export function examReturnPath(value:unknown):'/my-tools/c1-exam'|'/app'{return value==='/my-tools/c1-exam'?'/my-tools/c1-exam':'/app';}
export function examEntryMode(value:unknown):'signs'|'theory'|'hub'{return value==='theory'||value==='hub'?value:'signs';}