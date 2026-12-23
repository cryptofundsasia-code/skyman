import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const model=process.env.OPENAI_MODEL||'gpt-5.4-mini';
import {requestAI} from './gateway.mjs';
export const ask=(input,send)=>requestAI(input,process.env.OPENAI_API_KEY,model,send);
export function bridge(code,handler=ask){
 return createServer(async(req,res)=>{
 const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
 if(req.headers.host!=='127.0.0.1:18764')return reply(403,{});
 if(req.method==='GET'&&req.url==='/demo'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});return res.end('<!doctype html><title>Thử SkyMan</title><body style="font:20px system-ui;margin:10%"><h1>Thư viện</h1><p>Địa lý có 8 bài, Vật lý có 12 bài.</p><input type=search placeholder="Tìm bài học"><a href="#more">Mở danh mục</a>')}
 if(!/^chrome-extension:\/\/[a-p]{32}$/.test(req.headers.origin||'')||req.method!=='POST'||req.headers.authorization!=='Bearer '+code)return reply(403,{error:'Kiểm tra mã ghép nối.'});
 if(req.url==='/check')return reply(200,{model});
 if(req.url!=='/ask')return reply(404,{});
 let raw='';
 req.setEncoding('utf8');
 for await(const s of req){raw+=s;if(raw.length>50000)return reply(413,{error:'Nội dung quá dài.'})}
 try{
 const data=JSON.parse(raw);
 if(!data.task?.trim()||!Array.isArray(data.controls))return reply(400,{error:'Thiếu yêu cầu.'});
 reply(200,await handler(data))
 }catch(e){reply(502,{error:e.name==='TimeoutError'?'Quá 60 giây. Thử lại.':e.message})}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(!process.env.OPENAI_API_KEY){console.error('Thiếu OPENAI_API_KEY');process.exit(1)}
 const code=randomBytes(12).toString('hex');
 bridge(code).on('error',()=>console.error('Không mở được cổng 18764.')).listen(18764,'127.0.0.1',()=>console.log('SkyMan | '+model+'\nMa ghep noi: '+code+'\nGiu cua so nay mo. Ctrl+C de dung.'));
}
