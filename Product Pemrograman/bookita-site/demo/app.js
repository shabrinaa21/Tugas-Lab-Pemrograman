// Data bersama untuk laman pelanggan dan admin (disimpan di browser, tanpa server)
const BK=(()=>{
const KEY='bookita_demo_v1',BIZ='bookita_biz';
const services=[{id:'haircut',name:'Hair Cut',price:80000,dur:60},{id:'facial',name:'Facial',price:150000,dur:90},{id:'nail',name:'Nail Art',price:120000,dur:90},{id:'makeup',name:'Makeup',price:250000,dur:120}];
const staff=[{id:'sari',name:'Sari'},{id:'dewi',name:'Dewi'},{id:'rina',name:'Rina'}];
const slots=['09:00','10:00','11:00','13:00','14:00','15:00','16:00'];
const labels={pending:'Menunggu verifikasi',confirmed:'Terkonfirmasi',completed:'Selesai',cancelled:'Dibatalkan',no_show:'Tidak hadir'};
const DP=0.3,COMM=0.4;
const iso=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp'+Number(n).toLocaleString('id-ID');
const svc=id=>services.find(s=>s.id===id)||services[0];
const stf=id=>staff.find(s=>s.id===id)||staff[0];
const dateLabel=d=>new Date(d+'T00:00:00').toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
function seed(){
 const n=['Anisa Putri','Maya Sari','Rani Lestari','Dinda Ayu','Citra Dewi','Laras Ati','Nadia Fitri','Intan Permata','Wulan Sari','Bella Safira','Tiara Nur','Salsa Aulia','Mega Utami'];
 const r=[[-3,'09:00','haircut','sari','completed'],[-3,'11:00','facial','dewi','completed'],[-2,'10:00','nail','rina','completed'],[-2,'13:00','makeup','sari','no_show'],[-1,'14:00','facial','dewi','completed'],[-1,'15:00','haircut','rina','cancelled'],[0,'10:00','haircut','sari','confirmed'],[0,'13:00','nail','dewi','confirmed'],[0,'15:00','makeup','rina','pending'],[1,'09:00','facial','sari','confirmed'],[1,'11:00','haircut','dewi','pending'],[2,'10:00','nail','sari','confirmed'],[3,'14:00','makeup','dewi','pending']];
 return r.map((x,i)=>({code:'BK'+(100100+i*37),name:n[i],phone:'08121000'+(100+i),service:x[2],staff:x[3],date:iso(x[0]),slot:x[1],status:x[4],notes:'',created:Date.now()-(r.length-i)*3600e3}));
}
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v))return v}catch(e){}const s=seed();save(s);return s}
function save(l){try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}}
const taken=(l,st,d,sl)=>l.some(b=>b.staff===st&&b.date===d&&b.slot===sl&&b.status!=='cancelled');
const price=b=>svc(b.service).price;
function biz(){const q=new URLSearchParams(location.search).get('usaha');try{if(q&&q.trim())localStorage.setItem(BIZ,q.trim().slice(0,40));return localStorage.getItem(BIZ)||'Temcy Salon'}catch(e){return q||'Temcy Salon'}}
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2800)}
return{services,staff,slots,labels,DP,COMM,iso,esc,rp,svc,stf,dateLabel,seed,load,save,taken,price,biz,toast};
})();
