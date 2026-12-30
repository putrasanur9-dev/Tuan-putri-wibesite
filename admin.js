import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, STORAGE_BUCKET } from './config.js';
const supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const $=id=>document.getElementById(id);
let content={wishes:['','','',''],letter:'',signature:'',specialCaption:'',closing:['','',''],galleryCaption:'',photos:[],specialPhoto:'',music:''};
const loginPanel=$('login-panel'), editorPanel=$('editor-panel');
$('login-form').addEventListener('submit',async e=>{e.preventDefault();$('login-error').textContent='Signing in…';const {error}=await supabase.auth.signInWithPassword({email:$('email').value,password:$('password').value});if(error){$('login-error').textContent=error.message;return;}loginPanel.classList.add('hidden');editorPanel.classList.remove('hidden');await loadContent();});
$('logout').addEventListener('click',async()=>{await supabase.auth.signOut();location.reload();});
async function loadContent(){const {data,error}=await supabase.from('gift_site_content').select('content').eq('id',true).single();if(error){$('save-status').textContent='Could not load content: '+error.message;return;}content={...content,...(data?.content||{})};['wish1','wish2','wish3','wish4'].forEach((id,i)=>$(id).value=content.wishes?.[i]||'');$('letter').value=content.letter||'';$('signature').value=content.signature||'';$('special-caption-input').value=content.specialCaption||'';$('closing1').value=content.closing?.[0]||'';$('closing2').value=content.closing?.[1]||'';$('closing3').value=content.closing?.[2]||'';$('gallery-caption-input').value=content.galleryCaption||'';renderFileList();}
function safeName(name){return name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^-+|-+$/g,'');}
async function upload(file,prefix){const path=`${prefix}/${Date.now()}-${safeName(file.name)}`;const {error}=await supabase.storage.from(STORAGE_BUCKET).upload(path,file,{upsert:false,contentType:file.type});if(error)throw error;return path;}
$('photos').addEventListener('change',async e=>{const files=[...e.target.files];$('save-status').textContent='Uploading photos…';try{for(const f of files){if(!f.type.startsWith('image/'))continue;const path=await upload(f,'gallery');content.photos.push(path);}renderFileList();$('save-status').textContent=`${files.length} file(s) uploaded. Press Save all changes to publish them.`;}catch(err){$('save-status').textContent='Upload failed: '+err.message;}});
$('special-photo-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;$('save-status').textContent='Uploading special photo…';try{content.specialPhoto=await upload(f,'special');$('special-file-name').textContent=f.name;$('save-status').textContent='Special photo uploaded. Save changes to publish.';}catch(err){$('save-status').textContent='Upload failed: '+err.message;}});
$('music-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('audio/')){$('save-status').textContent='Please choose an audio file.';return;}$('save-status').textContent='Uploading music…';try{content.music=await upload(f,'music');$('music-file-name').textContent=f.name;$('save-status').textContent='Music uploaded. Save changes to publish.';}catch(err){$('save-status').textContent='Upload failed: '+err.message;}});
function renderFileList(){$('photo-list').innerHTML=content.photos.map((p,i)=>`<div>${i+1}. ${p.split('/').pop()} <button type="button" data-remove="${i}" class="text-button">Remove</button></div>`).join('');$('photo-list').querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{content.photos.splice(Number(b.dataset.remove),1);renderFileList();}));}
$('content-form').addEventListener('submit',async e=>{e.preventDefault();$('save-status').textContent='Saving…';content.wishes=['wish1','wish2','wish3','wish4'].map(id=>$(id).value.trim());content.letter=$('letter').value;content.signature=$('signature').value;content.specialCaption=$('special-caption-input').value;content.closing=[$('closing1').value,$('closing2').value,$('closing3').value];content.galleryCaption=$('gallery-caption-input').value;const {error}=await supabase.from('gift_site_content').upsert({id:true,content,updated_at:new Date().toISOString()},{onConflict:'id'});$('save-status').textContent=error?'Save failed: '+error.message:'Saved successfully. Your gift content is updated.';});
const {data:{session}}=await supabase.auth.getSession();if(session){loginPanel.classList.add('hidden');editorPanel.classList.remove('hidden');await loadContent();}

$('forgot-password').addEventListener('click', async () => {
  const email = $('email').value.trim();
  const status = $('recovery-status');

  if (!email) {
    status.textContent = 'Masukkan email akun editor terlebih dahulu.';
    return;
  }

  status.textContent = 'Mengirim email pemulihan...';

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + '/reset-password.html'
  });

  status.textContent = error
    ? 'Gagal mengirim: ' + error.message
    : 'Email pemulihan berhasil dikirim. Periksa kotak masuk email.';
});
