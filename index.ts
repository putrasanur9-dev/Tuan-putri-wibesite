import { createClient } from 'npm:@supabase/supabase-js@2'
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Content-Type':'application/json'}
async function sha256(value:string){const bytes=new TextEncoder().encode(value);const digest=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('')}
Deno.serve(async(req)=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors})
 if(req.method!=='POST')return new Response(JSON.stringify({error:'Method not allowed'}),{status:405,headers:cors})
 try{
  const {passcode}=await req.json();if(!/^\d{6}$/.test(String(passcode||'')))return new Response(JSON.stringify({error:'Masukkan kode enam digit.'}),{status:400,headers:cors})
  const expected=Deno.env.get('GIFT_PASSWORD_SHA256')||'';if(!expected||await sha256(String(passcode))!==expected)return new Response(JSON.stringify({error:'Kode belum tepat. Coba sekali lagi.'}),{status:401,headers:cors})
  const supabase=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const {data,error}=await supabase.from('gift_site_content').select('content').eq('id',true).single();if(error)throw error
  const c=data.content||{};const sign=async(path:string)=>{if(!path)return null;const {data,error}=await supabase.storage.from('birthday-gallery').createSignedUrl(path,3600);if(error)return null;return data.signedUrl}
  const [photoUrls,specialPhotoUrl,musicUrl]=await Promise.all([Promise.all((c.photos||[]).map(sign)),sign(c.specialPhoto),sign(c.music)])
  return new Response(JSON.stringify({content:{...c,photoUrls:photoUrls.filter(Boolean),specialPhotoUrl,musicUrl}}),{headers:cors})
 }catch(e){return new Response(JSON.stringify({error:'Konten hadiah belum bisa dibuka.'}),{status:500,headers:cors})}
})
