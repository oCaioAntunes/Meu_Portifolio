document.addEventListener('DOMContentLoaded', () => {
  const $=(s,sc=document)=>sc.querySelector(s);
  const $$=(s,sc=document)=>sc.querySelectorAll(s);
  const root=document.documentElement;

  // Persistência de tema
  try{
    const saved=localStorage.getItem('theme');
    if(saved) root.setAttribute('data-theme',saved);
  }catch{ /* ignore */ }

  // Ano
  const y=$('#year'); if(y) y.textContent=new Date().getFullYear();

  // Tema
  function toggleTheme(){
    const cur=root.getAttribute('data-theme')||'dark';
    const next=cur==='dark'?'light':'dark';
    root.setAttribute('data-theme',next);
    try{ localStorage.setItem('theme',next); }catch{}
  }
  const t1=$('#themeToggle'), t2=$('#themeToggleM');
  if(t1) t1.addEventListener('click',toggleTheme);
  if(t2) t2.addEventListener('click',toggleTheme);

  // Menu mobile (sheet)
  const sheet=$('#menuSheet'), burger=$('#burger'), closeBtn=$('#sheetClose');
  if(sheet){ sheet.setAttribute('aria-hidden','true'); }
  if(burger) burger.addEventListener('click',()=>sheet && sheet.setAttribute('aria-hidden','false'));
  if(closeBtn) closeBtn.addEventListener('click',()=>sheet && sheet.setAttribute('aria-hidden','true'));
  $$('.sheet-link',sheet||document).forEach(a=>a.addEventListener('click',()=>sheet && sheet.setAttribute('aria-hidden','true')));

  // Reveal on scroll
  const io=new IntersectionObserver((ents)=>{
    ents.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('visible'); });
  },{threshold:.12});
  $$('.reveal').forEach(el=>io.observe(el));

  // Modal
  const modalOverlay=$('#modalOverlay');
  $$('.btn[data-open-modal]').forEach(btn=>{
    btn.addEventListener('click',e=>{
      e.preventDefault(); if(modalOverlay) modalOverlay.setAttribute('aria-hidden','false');
    });
  });
  const modalClose=$('#modalClose');
  if(modalClose) modalClose.addEventListener('click',()=>modalOverlay && modalOverlay.setAttribute('aria-hidden','true'));
  if(modalOverlay) modalOverlay.addEventListener('click',e=>{
    if(e.target===modalOverlay) modalOverlay.setAttribute('aria-hidden','true');
  });

  // Anéis das skills (gradiente roxo->branco)
  function drawRing(canvas,percent,label){
    if(!canvas) return;
    const ctx=canvas.getContext('2d');
    const size=canvas.width, r=size/2-10, cx=size/2, cy=size/2;

    ctx.lineWidth=14;
    ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--border') || '#2a283a';
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();

    const grad=ctx.createLinearGradient(0,0,size,0);
    grad.addColorStop(0,getComputedStyle(document.body).getPropertyValue('--primary').trim() || '#7b4dff');
    grad.addColorStop(1,'#ffffff');
    ctx.strokeStyle=grad;

    let cur=0, target=(percent/100)*Math.PI*2;
    (function tick(){
      ctx.lineWidth=14;
      ctx.beginPath();
      ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+cur);
      ctx.stroke();
      if(cur<target){ cur+=0.06; requestAnimationFrame(tick); }
    })();

    ctx.fillStyle=getComputedStyle(document.body).getPropertyValue('--text') || '#e7e7ea';
    ctx.font='600 16px Inter'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(label,cx,cy);
  }
  $$('.skill-card').forEach(card=>{
    const c=card.querySelector('canvas');
    const per=Number(card.dataset.percent||50);
    const lab=card.dataset.label||'';
    drawRing(c, per, lab);
  });

  // Form: máscara e validações
  const tel=$('#telefone');
  if(tel){
    tel.addEventListener('input',e=>{
      let v=e.target.value.replace(/\D/g,'').slice(0,11);
      if(v.length>6) e.target.value=`(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
      else if(v.length>2) e.target.value=`(${v.slice(0,2)}) ${v.slice(2)}`;
      else e.target.value=v;
    });
  }
  const form=$('#contactForm'); const count=$('#count');
  if(form){
    const msg=$('#mensagem');
    if(msg && count){ msg.addEventListener('input',e=>{ count.textContent=Math.min(300,e.target.value.length); }); }
    form.addEventListener('submit',e=>{
      e.preventDefault();
      let ok=true; form.querySelectorAll('.error').forEach(el=>el.style.display='none');
      const nome=$('#nome'), email=$('#email'), telefone=$('#telefone'), mensagem=$('#mensagem');
      if(nome && nome.value.trim().length<2){ nome.nextElementSibling.style.display='block'; ok=false; }
      if(telefone && !/^\(\d{2}\)\s\d{5}-\d{4}$/.test(telefone.value)){ telefone.nextElementSibling.style.display='block'; ok=false; }
      if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){ email.nextElementSibling.style.display='block'; ok=false; }
      if(mensagem && mensagem.value.trim().length<10){ mensagem.parentElement.querySelector('.error').style.display='block'; ok=false; }
      if(ok){ alert('Mensagem enviada! (mock)'); form.reset(); if(count) count.textContent='0'; }
    });
  }

  // Partículas (roxo/branco)
  const canvas=$('#fx'); if(canvas){
    const ctx=canvas.getContext('2d');
    let w,h; function resize(){ w=canvas.width=innerWidth; h=canvas.height=innerHeight }
    resize(); addEventListener('resize',resize,{passive:true});
    let particles=[];
    addEventListener('mousemove',e=>{
      for(let i=0;i<2;i++){
        particles.push({x:e.clientX,y:e.clientY, vx:(Math.random()-.5)*0.6, vy:(Math.random()-.5)*0.6, a:1, r:2+Math.random()*2});
      }
    });
    function loop(){
      ctx.clearRect(0,0,w,h);
      const pcol1=getComputedStyle(document.body).getPropertyValue('--primary').trim() || '#7b4dff';
      particles.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy; p.a*=0.96; p.r*=0.995;
        const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*6);
        g.addColorStop(0, pcol1);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
      });
      particles=particles.filter(p=>p.a>.06 && p.r>0.6);
      requestAnimationFrame(loop);
    }
    loop();
  }
});
