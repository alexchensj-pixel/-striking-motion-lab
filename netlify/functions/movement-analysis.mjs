import { randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';
import { presignR2, r2Configured, prefixFor, objectKey, recordKey } from '../../server/r2.js';
const STORE_NAME='mi-sml-movement-analysis-videos';const MAX_BYTES=150*1024*1024;
const ALLOWED_TYPES=new Set(['video/mp4','video/quicktime','video/webm','video/x-m4v']);const DISCIPLINES=new Set(['boxeo','muay-thai','k1']);
const store=()=>getStore({name:STORE_NAME,region:'eu-central-1'});
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
const tokenFrom=(h)=>/^Bearer\s+([A-Za-z0-9._~+/-]+=*)$/i.exec(String(h||'').trim())?.[1]||null;let verify;
async function identity(req){if(!authConfigurado())return{error:json({error:'auth-not-configured'},503)};const token=tokenFrom(req.headers.get('authorization'));if(!token)return{error:json({error:'unauthenticated'},401,{'WWW-Authenticate':'Bearer'})};try{verify||=crearVerificador();const user=await verify(token);return user?.sub?{user}:{error:json({error:'unauthenticated'},401)};}catch{return{error:json({error:'unauthenticated'},401)};}}
const cleanName=(n)=>String(n||'training-video').replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,100);
async function readRecord(db,sub,id){const key=recordKey(sub,id);const raw=await db.get(key,{type:'text'});if(!raw)return null;try{const record=JSON.parse(raw);return record.ownerSub===sub&&record.id===id?{key,record}:null;}catch{return null;}}
export default async function handler(req){const path=new URL(req.url).pathname;if(!path.startsWith('/api/mi-sml/movement-analysis'))return json({error:'not-found'},404);if(!['GET','POST','DELETE'].includes(req.method))return json({error:'method-not-allowed'},405,{Allow:'GET, POST, DELETE'});const auth=await identity(req);if(auth.error)return auth.error;const sub=auth.user.sub;const db=store();
try{
 if(!r2Configured())return json({error:'r2-not-configured'},503);
 if(req.method==='POST'&&path==='/api/mi-sml/movement-analysis'){
  let body;try{body=await req.json();}catch{return json({error:'invalid-json'},400);}const fileName=cleanName(body.fileName);const mimeType=String(body.mimeType||'');const size=Number(body.size);const discipline=String(body.discipline||'');
  if(!Number.isSafeInteger(size)||size<1)return json({error:'video-required'},400);if(size>MAX_BYTES)return json({error:'file-too-large',maxBytes:MAX_BYTES},413);if(!ALLOWED_TYPES.has(mimeType))return json({error:'unsupported-video-type'},415);if(!DISCIPLINES.has(discipline))return json({error:'invalid-discipline'},400);if(body.consent!==true)return json({error:'consent-required'},400);
  const id=randomUUID();const ext=mimeType==='video/quicktime'?'mov':mimeType==='video/webm'?'webm':'mp4';const key=objectKey(sub,id,ext);const metadata={id,ownerSub:sub,objectKey:key,discipline,fileName,mimeType,size,createdAt:new Date().toISOString(),status:'uploading',analysisStatus:'uploading',modelVersion:null,confidence:null};
  await db.set(recordKey(sub,id),JSON.stringify(metadata));return json({video:{id,discipline,fileName,size,createdAt:metadata.createdAt,status:'uploading',analysisStatus:'uploading'},upload:{url:presignR2('PUT',key,{expires:900}),headers:{'Content-Type':mimeType}}},201);
 }
 if(req.method==='GET'&&path==='/api/mi-sml/movement-analysis'){
  const {blobs}=await db.list({prefix:prefixFor(sub)});const videos=[];for(const blob of blobs){if(!blob.key.endsWith('.json'))continue;const id=blob.key.split('/').pop().replace(/\.json$/,'');const found=await readRecord(db,sub,id);if(!found)continue;const v=found.record;videos.push({id:v.id,discipline:v.discipline,fileName:v.fileName,size:v.size,createdAt:v.createdAt,status:v.status,analysisStatus:v.analysisStatus,modelVersion:v.modelVersion||null,confidence:v.confidence??null});}videos.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));return json({data:'videos',videos});
 }
 const match=path.match(/^\/api\/mi-sml\/movement-analysis\/([a-f0-9-]{36})(?:\/(video|complete))?$/i);if(!match)return json({error:'not-found'},404);const id=match[1];const action=match[2]||'';const found=await readRecord(db,sub,id);if(!found)return json({error:'not-found'},404);const v=found.record;
 if(req.method==='POST'&&action==='complete'){const head=await fetch(presignR2('HEAD',v.objectKey,{expires:60}),{method:'HEAD'});if(!head.ok)return json({error:'upload-not-found'},409);const actual=Number(head.headers.get('content-length')||0);if(actual!==v.size)return json({error:'upload-size-mismatch'},409);v.status='uploaded';v.uploadedAt=new Date().toISOString();await db.set(found.key,JSON.stringify(v));return json({data:'video-uploaded',id});}
 if(req.method==='GET'&&action==='video')return json({url:presignR2('GET',v.objectKey,{expires:300})});
 if(req.method==='DELETE'&&!action){const removed=await fetch(presignR2('DELETE',v.objectKey,{expires:60}),{method:'DELETE'});if(!removed.ok&&removed.status!==404)return json({error:'storage-unavailable'},503);await db.delete(found.key);return json({data:'video-deleted',id});}
 return json({error:'not-found'},404);
}catch(error){console.error('movement-analysis storage failure',error?.message||error?.name||'unknown');return json({error:error?.message==='r2-not-configured'?'r2-not-configured':'storage-unavailable'},503);}}
