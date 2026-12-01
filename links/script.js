const DATA=[
 ["Social",[
  ["X","@ah_mashrafi","https://x.com/ah_mashrafi","#e9e6f2","X","twitter"],
  ["Instagram","@ah_mashrafi","https://www.instagram.com/ah_mashrafi/","#ee4b8a","IG","photos"],
  ["TikTok","@ah_mashrafi","https://www.tiktok.com/@ah_mashrafi","#3de8e0","TT","short video"],
  ["Threads","@ah_mashrafi","https://www.threads.com/@ah_mashrafi","#e9e6f2","TH",""],
  ["Bluesky","@ah-mashrafi.bsky.social","https://bsky.app/profile/ah-mashrafi.bsky.social","#3b9bff","BS",""],
  ["Reddit","u/ah-mashrafi","https://www.reddit.com/user/ah-mashrafi/","#ff6a33","r/","forum"],
  ["Telegram","@ah_mashrafi","https://t.me/ah_mashrafi","#38b6ee","TG","messaging chat"],
  ["Discord","Join my server","https://discord.gg/CY8zKfNN3u","#7b86ff","DC","community chat"],
  ["Email","ahmashrafi@proton.me","mailto:ahmashrafi@proton.me","#b79cff","@","contact mail"]]],
 ["Code",[
  ["GitHub","ah-mashrafi","https://github.com/ah-mashrafi","#e9e6f2","GH","git repositories"],
  ["GitLab","ah-mashrafi","https://gitlab.com/ah-mashrafi","#fc7a3c","GL","git"],
  ["Stack Overflow","Ahsan Mashrafi","https://stackoverflow.com/users/33088871/ahsan-mashrafi","#f48a2a","SO","questions answers"],
  ["Codewars","ah-mashrafi","https://www.codewars.com/users/ah-mashrafi","#e5664a","CW","kata practice"],
  ["Codeforces","ah-mashrafi","https://codeforces.com/profile/ah-mashrafi","#4a9df0","CF","competitive programming"],
  ["HackerRank","ah_mashrafi","https://www.hackerrank.com/profile/ah_mashrafi","#37d27a","HR","practice"],
  ["Exercism","ah-mashrafi","https://exercism.org/profiles/ah-mashrafi","#8f8cf5","EX","practice mentoring"],
  ["freeCodeCamp","ah-mashrafi","https://www.freecodecamp.org/ah-mashrafi","#3fd9b0","fCC","learning"],
  ["Replit","@ah-mashrafi","https://replit.com/@ah-mashrafi","#ff7a2e","RE","online ide"],
  ["CodePen","ah-mashrafi","https://codepen.io/ah-mashrafi","#e9e6f2","CP","frontend demos"]]],
 ["AI, data and packages",[
  ["Hugging Face","ah-mashrafi","https://huggingface.co/ah-mashrafi","#ffd43b","HF","ai machine learning models"],
  ["Kaggle","ahmashrafi99","https://www.kaggle.com/ahmashrafi99","#2cc4ff","KG","data science"],
  ["npm","ah-mashrafi","https://www.npmjs.com/~ah-mashrafi","#f05252","npm","javascript packages"],
  ["PyPI","ah-mashrafi","https://pypi.org/user/ah-mashrafi/","#5aa3e0","Py","python packages"],
  ["Docker Hub","ahmashrafi","https://hub.docker.com/u/ahmashrafi","#3aa1f5","DK","containers images"]]],
 ["Writing and career",[
  ["LinkedIn","ah-mashrafi","https://www.linkedin.com/in/ah-mashrafi","#4a9be8","in","professional"],
  ["DEV Community","@ah_mashrafi","https://dev.to/ah_mashrafi","#e9e6f2","DEV","blog articles"],
  ["Hashnode","@ah-mashrafi","https://hashnode.com/@ah-mashrafi","#6a82ff","HN","blog articles"],
  ["Peerlist","ah_mashrafi","https://peerlist.io/ah_mashrafi","#2fc76a","PL","professional portfolio"],
  ["Medium","@ah-mashrafi","https://medium.com/@ah-mashrafi","#e9e6f2","M","blog articles"]]],
 ["Video and streaming",[
  ["YouTube","@ah_mashrafi","https://www.youtube.com/@ah_mashrafi","#ff4040","YT","video"],
  ["Twitch","@ah_mashrafi","https://www.twitch.tv/ah_mashrafi","#a56bff","TW","live gaming"],
  ["Kick","@ah-mashrafi","https://kick.com/ah-mashrafi","#53fc18","K","live gaming"]]]
];
const ARROW='<svg class="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const dir=document.getElementById('dir'),chips=document.getElementById('chips'),total=document.getElementById('total'),empty=document.getElementById('empty'),q=document.getElementById('q');
let cat='All',i=0;

DATA.forEach(([title,items])=>{
  const g=document.createElement('section');g.className='group';g.dataset.cat=title;
  g.innerHTML=`<h2>${title}<span>${items.length}</span></h2>`+items.map(([n,h,u,c,ic,k])=>{
    const ext=u.startsWith('http')?' target="_blank" rel="noopener noreferrer"':'';
    return `<a class="row" style="--c:${c};--i:${i++}" href="${u}"${ext} data-s="${(n+' '+h+' '+k+' '+title).toLowerCase()}"><span class="ic" aria-hidden="true">${ic}</span><span class="nm">${n}</span><span class="hd">${h}</span>${ARROW}</a>`;
  }).join('');
  dir.appendChild(g);
});
['All',...DATA.map(d=>d[0])].forEach(c=>{
  const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=c;
  b.setAttribute('aria-pressed',c==='All');
  b.onclick=()=>{cat=c;[...chips.children].forEach(x=>x.setAttribute('aria-pressed',x===b));apply()};
  chips.appendChild(b);
});
const rows=[...document.querySelectorAll('.row')],groups=[...document.querySelectorAll('.group')];
function apply(){
  const s=q.value.trim().toLowerCase();let n=0;
  groups.forEach(g=>{
    const inCat=cat==='All'||g.dataset.cat===cat;let any=false;
    g.querySelectorAll('.row').forEach(r=>{const m=inCat&&r.dataset.s.includes(s);r.hidden=!m;if(m){any=true;n++}});
    g.hidden=!any;
  });
  total.textContent=`${n} of ${rows.length} links`;
  empty.style.display=n?'none':'block';
}
q.addEventListener('input',apply);
addEventListener('keydown',e=>{
  if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus()}
  else if(e.key==='Escape'&&document.activeElement===q){q.value='';apply();q.blur()}
});
apply();
setTimeout(()=>document.body.classList.remove('intro'),1800);

document.getElementById('year').textContent=new Date().getFullYear();
const clock=document.getElementById('clock');
function tick(){
  try{clock.textContent='Dhaka, Bangladesh — '+new Intl.DateTimeFormat('en',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Dhaka'}).format(new Date())+' local time'}catch(e){}
}
tick();setInterval(tick,30000);

const copy=document.getElementById('copy');
copy.onclick=async()=>{
  try{await navigator.clipboard.writeText('ahmashrafi@proton.me');copy.textContent='Copied'}catch(e){copy.textContent='ahmashrafi@proton.me'}
  setTimeout(()=>copy.textContent='Copy email',1800);
};

// one soft light that follows the pointer, and the name catches it
const root=document.documentElement,h1=document.getElementById('name');let raf=0;
if(matchMedia('(pointer:fine)').matches)addEventListener('pointermove',e=>{
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
    root.style.setProperty('--mx',e.clientX+'px');root.style.setProperty('--my',e.clientY+'px');
    const r=h1.getBoundingClientRect();
    h1.style.setProperty('--nx',(e.clientX-r.left)+'px');h1.style.setProperty('--ny',(e.clientY-r.top)+'px');
  });
});
