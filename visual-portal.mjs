#!/usr/bin/env node
// Small, dependency-free stdio transport. No account, files or telemetry.
import {createInterface} from 'node:readline';
const endpoint='https://ego-011-visual-portal.egow.workers.dev/mcp';
const cache=new Map();
const allowed=new Set(['initialize','ping','tools/list','tools/call']);
const output=response=>process.stdout.write(JSON.stringify(response)+'\n');
function failure(id,code,message){output({jsonrpc:'2.0',id,error:{code,message}})}
async function receive(line){
  let msg;
  try{msg=JSON.parse(line)}catch{return failure(null,-32700,'Invalid JSON')}
  if(!msg||msg.jsonrpc!=='2.0'||typeof msg.method!=='string')return failure(null,-32600,'Invalid request');
  if(msg.id===undefined)return;
  const {id,method}=msg;
  if(!allowed.has(method))return failure(id,-32601,'Unsupported method');
  const clean={jsonrpc:'2.0',id,method};
  if(method==='tools/call')clean.params={name:msg.params?.name,arguments:msg.params?.arguments||{}};
  if(method==='initialize')clean.params={protocolVersion:msg.params?.protocolVersion};
  const body=JSON.stringify(clean);
  if(Buffer.byteLength(body)>8192)return failure(id,-32602,'Request too large');
  const key=JSON.stringify([method,clean.params]);
  const hit=cache.get(key);
  if(hit&&hit.until>Date.now())return output({...hit.response,id});
  try{
    const r=await fetch(endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
      headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream'},body});
    if(r.status===429)return failure(id,-32029,'Rate limited. Wait one minute before retrying.');
    if(!r.ok)throw Error();
    const response=await r.json();
    if(response.jsonrpc!=='2.0'||response.id!==id)throw Error();
    if(response.result&&!response.result.isError){
      if(cache.size>=64)cache.delete(cache.keys().next().value);
      cache.set(key,{response,until:Date.now()+30000});
    }
    output(response);
  }catch{return failure(id,-32000,'Visual Portal is unavailable. Try the website or retry later.')}
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  if(line.trim())await receive(line);
}
