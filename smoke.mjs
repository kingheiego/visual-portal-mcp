import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const child=spawn(process.execPath,[fileURLToPath(new URL('./visual-portal.mjs',import.meta.url))],{stdio:['pipe','pipe','inherit']});
const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]();
let id=0;
async function send(method,params={}){
  child.stdin.write(JSON.stringify({jsonrpc:'2.0',id:++id,method,params})+'\n');
  const response=JSON.parse((await lines.next()).value);
  assert.equal(response.id,id);
  if(response.error)throw Error(response.error.message);
  return response.result;
}
const call=async(name,args)=>(await send('tools/call',{name,arguments:args})).structuredContent;
try{
  assert.equal((await send('initialize',{protocolVersion:'2025-06-18'})).serverInfo.name,'Visual Portal');
  assert.equal((await send('tools/list')).tools.length,8);
  const {results}=await call('search',{query:'空撮',limit:2});assert(results.length);
  const ref=results[0].id;
  assert.equal((await call('fetch',{id:ref})).id,ref);
  assert((await call('list_techniques',{domain:'camera'})).total>0);
  assert((await call('recommend_references',{domain:'camera',only:true})).results.length>0);
  assert(Array.isArray((await call('find_similar',{id:ref})).results));
  assert((await call('get_prompt_layers',{id:ref,lang:'en'})).layers.length>0);
  assert((await call('compose_prompt',{parts:[{id:ref,indices:[0]}]})).prompt.length>0);
  assert.equal((await call('render_reference_cards',{ids:[ref]})).cards[0].id,ref);
  console.log('PASS: discovery and eight public tools');
}finally{child.stdin.end()}
