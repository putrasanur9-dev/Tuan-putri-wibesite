const crypto = require('crypto');
exports.handler = async (event) => {
  const headers = { 'Content-Type':'application/json', 'Cache-Control':'no-store', 'Access-Control-Allow-Origin':'*' };
  if (event.httpMethod === 'OPTIONS') return { statusCode:204, headers };
  if (event.httpMethod !== 'POST') return { statusCode:405, headers, body:JSON.stringify({error:'Method not allowed'}) };
  try {
    const { passcode } = JSON.parse(event.body || '{}');
    if (!/^\d{6}$/.test(String(passcode || ''))) return { statusCode:400, headers, body:JSON.stringify({error:'Masukkan kode enam digit.'}) };
    const expected = process.env.GIFT_PASSWORD_SHA256;
    const projectUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!expected || !projectUrl || !serviceKey) throw new Error('Server belum dikonfigurasi.');
    const actual = crypto.createHash('sha256').update(String(passcode)).digest('hex');
    const a=Buffer.from(actual,'hex'), b=Buffer.from(expected,'hex');
    if (a.length!==b.length || !crypto.timingSafeEqual(a,b)) return { statusCode:401, headers, body:JSON.stringify({error:'Kode belum tepat. Coba sekali lagi.'}) };
    const restHeaders={ apikey:serviceKey, Authorization:`Bearer ${serviceKey}` };
    const rowRes=await fetch(`${projectUrl}/rest/v1/gift_site_content?id=eq.true&select=content`,{headers:restHeaders});
    if(!rowRes.ok) throw new Error('Konten hadiah belum bisa dibaca.');
    const rows=await rowRes.json(); if(!rows.length) throw new Error('Konten hadiah belum diisi.');
    const content=rows[0].content||{};
    async function signed(path){if(!path)return null;const r=await fetch(`${projectUrl}/storage/v1/object/sign/birthday-gallery/${path.split('/').map(encodeURIComponent).join('/')}`,{method:'POST',headers:{...restHeaders,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:3600})});if(!r.ok)return null;const d=await r.json();return d.signedURL?.startsWith('http')?d.signedURL:`${projectUrl}/storage/v1${d.signedURL}`;}
    const [photoUrls,specialPhotoUrl,musicUrl]=await Promise.all([Promise.all((content.photos||[]).map(signed)),signed(content.specialPhoto),signed(content.music)]);
    return {statusCode:200,headers,body:JSON.stringify({content:{...content,photoUrls:photoUrls.filter(Boolean),specialPhotoUrl,musicUrl}})};
  } catch(e) { return {statusCode:500,headers,body:JSON.stringify({error:e.message||'Terjadi kesalahan server.'})}; }
};
