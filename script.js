// Simple script: theme + captcha + contact protection + form validation

(function(){
  // theme
  const setTheme = t => { document.documentElement.setAttribute('data-theme', t); localStorage.setItem('theme', t); };
  const saved = localStorage.getItem('theme') || 'light';
  setTheme(saved);

  const tbtn = document.getElementById('themeBtn');
  const tbtn2 = document.getElementById('themeBtn2');
  [tbtn, tbtn2].forEach(b=>{
    if(!b) return;
    b.addEventListener('click', ()=>{
      const now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(now);
    });
  });

  // simple captcha generator
  function rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
  function gen(){
    const ops = ['+','*','/'];
    const op = ops[Math.floor(Math.random()*ops.length)];
    let a,b,ans;
    if(op === '+'){ a = rand(2,40); b = rand(2,40); ans = a + b; return {q:`${a} + ${b} = ?`, ans}; }
    if(op === '*'){ a = rand(2,12); b = rand(2,12); ans = a * b; return {q:`${a} × ${b} = ?`, ans}; }
    // division ensure integer
    b = rand(2,12); ans = rand(2,12); a = b * ans; return {q:`${a} ÷ ${b} = ?`, ans};
  }

  // modal logic
  const toContact = document.getElementById('toContact');
  const modal = document.getElementById('modal');
  const qEl = document.getElementById('q');
  const ansEl = document.getElementById('ans');
  const ok = document.getElementById('ok');
  const cancel = document.getElementById('cancel');
  let current = null;

  if(toContact && modal && qEl && ansEl && ok && cancel){
    toContact.addEventListener('click', () => {
      current = gen();
      qEl.textContent = current.q;
      ansEl.value = '';
      modal.classList.remove('hidden');
      ansEl.focus();
    });

    cancel.addEventListener('click', ()=> modal.classList.add('hidden'));

    ok.addEventListener('click', ()=>{
      const v = Number(ansEl.value);
      if(!Number.isFinite(v) || ansEl.value === ''){ alert('Please enter a number'); return; }
      if(v === current.ans){
        sessionStorage.setItem('passedCaptcha','1');
        modal.classList.add('hidden');
        window.location.href = 'contact.html';
      } else {
        alert('Wrong answer');
        current = gen(); qEl.textContent = current.q; ansEl.value=''; ansEl.focus();
      }
    });

    ansEl.addEventListener('keydown', (e)=>{ if(e.key==='Enter') ok.click(); });
  }

  // protect contact page direct access
  if(location.pathname.endsWith('contact.html') || location.href.endsWith('/contact.html')){
    if(sessionStorage.getItem('passedCaptcha') !== '1'){
      alert('Please solve the captcha first.');
      location.href = 'index.html';
    }
  }

  // form validation
  const form = document.getElementById('form');
  if(form){
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const full = (document.getElementById('full')||{}).value.trim();
      const email = (document.getElementById('email')||{}).value.trim();
      const country = (document.getElementById('country')||{}).value.trim();
      const comments = (document.getElementById('comments')||{}).value.trim();

      if(!full || !email || !country || !comments){ alert('Fill all fields'); return; }
      const p = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!p.test(email)){ alert('Enter a valid email'); return; }

      sessionStorage.removeItem('passedCaptcha'); // require new captcha next time
      alert('Submitted — thank you.');
      form.reset();
    });
  }

})();
