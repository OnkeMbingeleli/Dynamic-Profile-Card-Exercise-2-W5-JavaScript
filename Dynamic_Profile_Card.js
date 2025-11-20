(() => {
  const card = document.getElementById('profileCard');
  const inner = card.querySelector('.card-inner');
  const avatar = document.getElementById('profileImage');
  const avatarGlow = card.querySelector('.avatar-glow');
  const nameEl = document.getElementById('profileName');
  const roleEl = document.getElementById('profileRole');
  const bioEl = document.getElementById('profileBio');

  const updateNameBtn = document.getElementById('updateNameBtn');
  const updateRoleBtn = document.getElementById('updateRoleBtn');
  const changeImageBtn = document.getElementById('changeImageBtn');
  const toggleStatusBtn = document.getElementById('toggleStatusBtn');
  const themeToggle = document.getElementById('themeToggle');

  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let W = innerWidth, H = innerHeight;
  canvas.width = W * devicePixelRatio;
  canvas.height = H * devicePixelRatio;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.scale(devicePixelRatio, devicePixelRatio);


  function resize() {
    W = innerWidth; H = innerHeight;
    canvas.width = W * devicePixelRatio;
    canvas.height = H * devicePixelRatio;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.scale(devicePixelRatio, devicePixelRatio);
  }
  addEventListener('resize', resize);

  const rand = (a,b)=> Math.random()*(b-a)+a;
  const clamp = (v,a,b)=> Math.max(a, Math.min(b, v));


  const particles = [];
  const MAX = 300;
  function hueFromIndex(i){ return (i * 47) % 360; }
  class P {
    constructor(x,y,dx,dy,r,life,hue){
      this.x = x; this.y = y; this.dx = dx; this.dy = dy;
      this.r = r; this.life = life; this.age = 0; this.hue = hue;
      this.alpha = 1;
    }
    update(){
      this.x += this.dx;
      this.y += this.dy;
      this.dy += 0.02;
      this.dx *= 0.995;
      this.age++;
      this.alpha = clamp(1 - this.age/this.life, 0, 1);
      return this.age < this.life;
    }
    draw(ctx){
      ctx.save();
      ctx.beginPath();
      ctx.fillStyle = `hsla(${this.hue},90%,60%, ${this.alpha})`;
      ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }

  function spawnBurst(x,y,count=20){
    for(let i=0;i<count;i++){
      if(particles.length > MAX) break;
      const a = rand(0, Math.PI*2);
      const sp = rand(1.2, 4.6);
      const dx = Math.cos(a)*sp;
      const dy = Math.sin(a)*sp;
      const r = rand(1.4, 5);
      const life = rand(50, 120);
      const hue = rand(0, 360);
      particles.push(new P(x, y, dx, dy, r, life, hue));
    }
  }

  function tick(){
    ctx.clearRect(0,0,W,H);
    for(let i = particles.length -1; i>=0; i--){
      const p = particles[i];
      if(!p.update()) particles.splice(i,1);
      else p.draw(ctx);
    }
    requestAnimationFrame(tick);
  }
  tick();


  setInterval(()=> {
    if(particles.length < MAX) {
      spawnBurst(rand(20, W-20), rand( H - 80, H - 10), 1);
    }
  }, 300);

  function handleMove(e){
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width/2;
    const cy = rect.top + rect.height/2;
    const rx = (e.clientX - cx) / rect.width;
    const ry = (e.clientY - cy) / rect.height;
    const rotY = clamp(rx * 18, -20, 20);
    const rotX = clamp(-ry * 14, -16, 16);
    inner.style.transform = `translateZ(20px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    avatar.style.transform = `translateX(${-rotY*1.2}px) translateY(${rotX*0.6}px) scale(1.02)`;
    avatarGlow.style.transform = `translateX(${-rotY*1.6}px) translateY(${rotX*0.8}px) scale(1.02)`;
  }
  function handleLeave(){
    inner.style.transform = '';
    avatar.style.transform = '';
    avatarGlow.style.transform = '';
  }
  card.addEventListener('mousemove', handleMove);
  card.addEventListener('mouseleave', handleLeave);
  card.addEventListener('touchmove', (ev)=> {
    if(ev.touches && ev.touches[0]) handleMove(ev.touches[0]);
  }, {passive:true});

  let typingTimer = null;
  function typeRole(text){
    clearInterval(typingTimer);
    roleEl.textContent = '';
    let i=0;
    typingTimer = setInterval(()=>{
      roleEl.textContent += text.charAt(i) || '';
      i++;
      if(i > text.length){
        clearInterval(typingTimer);
      }
    }, 40);
  }

  typeRole('Software Developer');

  function createRipple(e){
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
    ripple.style.top  = (e.clientY - rect.top  - size/2) + 'px';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', ()=> ripple.remove());
  }

  document.querySelectorAll('.btn').forEach(btn=>{
    btn.addEventListener('click', (e)=> {
      createRipple(e);
    });
  });


  updateNameBtn.addEventListener('click', ()=>{
    const val = prompt('Enter new name:', nameEl.textContent);
    if(val) {
      nameEl.textContent = val;
      spawnBurst(card.getBoundingClientRect().left + card.offsetWidth/2,
                 card.getBoundingClientRect().top + 30, 26);
    }
  });

  updateRoleBtn.addEventListener('click', ()=>{
    const val = prompt('Enter new role:', roleEl.textContent || 'Developer');
    if(val) {
      typeRole(val);
      spawnBurst(card.getBoundingClientRect().left + card.offsetWidth/2,
                 card.getBoundingClientRect().top + 30, 22);
    }
  });

  changeImageBtn.addEventListener('click', ()=>{
    const url = prompt('Enter image URL (http/https):', avatar.src);
    if(url) {
      avatar.style.opacity = 0;
      setTimeout(()=> {
        avatar.src = url;
        avatar.addEventListener('load', ()=> {
          avatar.style.opacity = 1;
          spawnBurst(card.getBoundingClientRect().left + card.offsetWidth/2,
                     card.getBoundingClientRect().top + card.offsetHeight/2, 40);
        }, {once:true});
      }, 300);
    }
  });

  toggleStatusBtn.addEventListener('click', ()=>{
    card.classList.toggle('active-status');
    const rect = card.getBoundingClientRect();
    if(card.classList.contains('active-status')){
      spawnBurst(rect.left + rect.width/2, rect.top + rect.height/2, 45);
    } else {
      spawnBurst(rect.left + rect.width/2, rect.top + rect.height/2, 12);
    }
  });

  themeToggle.addEventListener('click', ()=> {
    document.body.classList.toggle('light');
    spawnBurst(rand(W*0.2, W*0.8), rand(H*0.2, H*0.8), 14);
  });

  card.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter'){
      card.classList.add('active-status');
      setTimeout(()=> card.classList.remove('active-status'), 900);
      const rect = card.getBoundingClientRect();
      spawnBurst(rect.left + rect.width/2, rect.top + rect.height/2, 30);
    }
  });

  canvas.addEventListener('click', (e)=>{
    spawnBurst(e.clientX, e.clientY, 28);
  });

  function maintainParticles() {
    while(particles.length > 1000) particles.shift();
    requestAnimationFrame(maintainParticles);
  }
  maintainParticles();

  setTimeout(()=> {
    const rect = card.getBoundingClientRect();
    spawnBurst(rect.left + rect.width/2, rect.top + rect.height/2, 40);
  }, 600);

})();