const $=id=>document.getElementById(id);
$('year').textContent=new Date().getFullYear();
setTimeout(()=>document.body.classList.remove('intro'),1500);

/* local time in Dhaka */
function tick(){
  try{$('clock').textContent='Dhaka, Bangladesh — '+new Intl.DateTimeFormat('en',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Dhaka'}).format(new Date())+' local time'}catch(e){}
}
tick();setInterval(tick,30000);

/* copy email */
const copy=$('copy');
copy.onclick=async()=>{
  try{await navigator.clipboard.writeText('ahmashrafi@proton.me');copy.textContent='Copied'}
  catch(e){copy.textContent='ahmashrafi@proton.me'}
  setTimeout(()=>copy.textContent='Copy email',1800);
};

/* projects from GitHub */
const USER='ah-mashrafi',box=$('repos');
const COLORS={JavaScript:'#f1e05a',TypeScript:'#3178c6',Python:'#4b8bbe',HTML:'#e34c26',CSS:'#a56bff',Java:'#e08a3c',C:'#9aa0a6','C++':'#f34b7d','C#':'#6bbf59',Go:'#00add8',Rust:'#dea584',PHP:'#8892bf',Shell:'#89e051','Jupyter Notebook':'#f37626',Dart:'#00b4ab',Kotlin:'#a97bff'};
function say(msg){box.innerHTML='';const p=document.createElement('p');p.className='state';p.textContent=msg;box.appendChild(p)}
function card(r){
  const a=document.createElement('a');a.className='repo';a.href=r.html_url;a.target='_blank';a.rel='noopener noreferrer';
  const b=document.createElement('b');b.append(r.name);const i=document.createElement('i');i.textContent='↗';b.appendChild(i);
  const p=document.createElement('p');p.textContent=r.description||'No description yet. Open the repository to see the code.';
  const m=document.createElement('div');m.className='meta';
  if(r.language){const l=document.createElement('span'),d=document.createElement('span');d.className='dot';d.style.setProperty('--c',COLORS[r.language]||'#2a3df5');l.append(d,r.language);m.appendChild(l)}
  if(r.stargazers_count){const s=document.createElement('span');s.textContent='★ '+r.stargazers_count;m.appendChild(s)}
  a.append(b,p,m);return a;
}
function show(list){
  if(!list.length)return say('Nothing public to show yet. New projects will appear here.');
  box.innerHTML='';list.forEach(r=>box.appendChild(card(r)));
}
(async()=>{
  try{
    const cached=sessionStorage.getItem('repos');
    if(cached)return show(JSON.parse(cached));
    const res=await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`);
    if(!res.ok)throw new Error(res.status);
    const list=(await res.json()).filter(r=>!r.fork&&!r.archived&&r.name.toLowerCase()!==USER&&r.name!=='ahmashrafi.com')
      .sort((a,b)=>b.stargazers_count-a.stargazers_count||new Date(b.pushed_at)-new Date(a.pushed_at)).slice(0,6)
      .map(({name,html_url,description,language,stargazers_count})=>({name,html_url,description,language,stargazers_count}));
    try{sessionStorage.setItem('repos',JSON.stringify(list))}catch(e){}
    show(list);
  }catch(e){say('Couldn’t load projects right now. You can browse them directly on GitHub.')}
})();
