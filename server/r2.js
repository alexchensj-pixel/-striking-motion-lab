import { createHash, createHmac } from 'node:crypto';
const env=(key)=>globalThis.Netlify?.env?.get?.(key)||process.env[key]||'';
export const contextName=()=>String(env('CONTEXT')||'production').toLowerCase().replace(/[^a-z0-9-]/g,'-').slice(0,40)||'production';
export const ownerKey=(sub)=>createHash('sha256').update(sub).digest('hex').slice(0,32);
export const prefixFor=(sub)=>`${contextName()}/${ownerKey(sub)}/`;
export const r2Configured=()=>Boolean(env('R2_ENDPOINT')&&env('R2_BUCKET_NAME')&&env('R2_ACCESS_KEY_ID')&&env('R2_SECRET_ACCESS_KEY'));
const config=()=>{const c={endpoint:env('R2_ENDPOINT').replace(/\/$/,''),bucket:env('R2_BUCKET_NAME'),access:env('R2_ACCESS_KEY_ID'),secret:env('R2_SECRET_ACCESS_KEY')};if(!Object.values(c).every(Boolean))throw new Error('r2-not-configured');return c;};
const sha=(v)=>createHash('sha256').update(v).digest('hex');
const hmac=(k,v,encoding)=>createHmac('sha256',k).update(v).digest(encoding);
const enc=(v)=>encodeURIComponent(v).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
export function presignR2(method,key,{expires=900}={}){const c=config();const base=new URL(c.endpoint);const host=base.host;const path=`${base.pathname.replace(/\/$/,'')}/${enc(c.bucket)}/${key.split('/').map(enc).join('/')}`;const now=new Date();const stamp=now.toISOString().replace(/[:-]|\.\d{3}/g,'');const day=stamp.slice(0,8);const scope=`${day}/auto/s3/aws4_request`;const params=new URLSearchParams({'X-Amz-Algorithm':'AWS4-HMAC-SHA256','X-Amz-Credential':`${c.access}/${scope}`,'X-Amz-Date':stamp,'X-Amz-Expires':String(expires),'X-Amz-SignedHeaders':'host'});const query=()=>[...params.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${enc(k)}=${enc(v)}`).join('&');const canonical=`${method}\n${path}\n${query()}\nhost:${host}\n\nhost\nUNSIGNED-PAYLOAD`;const toSign=`AWS4-HMAC-SHA256\n${stamp}\n${scope}\n${sha(canonical)}`;const kd=hmac('AWS4'+c.secret,day);const kr=hmac(kd,'auto');const ks=hmac(kr,'s3');const signing=hmac(ks,'aws4_request');params.set('X-Amz-Signature',hmac(signing,toSign,'hex'));return `${base.origin}${path}?${query()}`;}
export const objectKey=(sub,id,ext)=>`${prefixFor(sub)}${id}.${ext}`;
export const recordKey=(sub,id)=>`${prefixFor(sub)}${id}.json`;
