(() => {
  'use strict';
  const dialog = document.querySelector('#terminal');
  const opener = document.querySelector('.terminal-opener');
  const consoleOut = document.querySelector('#terminal-output');
  const field = document.querySelector('#command');
  const form = document.querySelector('.terminal-form');
  const close = document.querySelector('.terminal-close');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = new Map([
    ['inicio','#inicio'],['proyectos','#proyectos'],['sobre-mi','#sobre-mi'],['experiencia','#experiencia'],['formacion','#formacion'],['certificaciones','#certificaciones'],['habilidades','#habilidades'],['contacto','#contacto'],
    ['neon','#proyecto-neon'],['yourtool','#proyecto-yourtool'],['yourtool-web','#proyecto-yourtool-web'],['ods','#proyecto-ods'],['ryo','#proyecto-ryo'],['navidad','#proyecto-navidad']
  ]);
  const history = [];
  let cursor = 0, draft = '';
  function line(text, className = '') {
    const row = document.createElement('p');
    row.className = className;
    row.textContent = text;
    consoleOut.append(row);
    while(consoleOut.childElementCount > 120) consoleOut.firstElementChild.remove();
    consoleOut.scrollTop = consoleOut.scrollHeight;
  }
  function navigate(key) {
    const selector = sections.get(key);
    if (!selector || !document.querySelector(selector)) return line('Destino no encontrado. Prueba «open proyectos» o «projects».');
    dialog.close();
    const target = document.querySelector(selector);
    target.setAttribute('tabindex','-1');
    try { window.history.pushState(null,'',selector); } catch { window.location.hash=selector; }
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
  }
  function openCase(key) {
    const selector=sections.get(key);
    const card=selector&&document.querySelector(selector);
    const link=card?.querySelector('.project-link');
    if(!link)return line('Ficha no encontrada. Usa «projects» para ver los nombres.');
    window.location.assign(link.href);
  }
  function command(input) {
    const [cmd,...args] = input.toLowerCase().split(/\s+/);
    switch (cmd) {
      case 'ayuda': case 'help': line('help         muestra esta ayuda\nabout        quién soy\nprojects     lista los proyectos y sus accesos\nopen <id>    navega a una sección o proyecto\nficha <id>   abre el detalle de un proyecto\nexperiencia  trayectoria profesional\nformacion    estudios e idiomas\ncertificados muestra los certificados\nhabilidades   herramientas y habilidades\ncontact      abre la sección de contacto\nclear        limpia la pantalla\nexit         cierra la terminal'); break;
      case 'about': case 'whoami': line('Álvaro Espinosa · Valencia. Desarrollo web y software; estudiante de DAM.'); break;
      case 'proyectos': case 'projects': case 'ls':
        line([...document.querySelectorAll('[data-project]')].map((item) => item.dataset.project.padEnd(10) + ' ' + item.querySelector('h3').textContent).join('\n') + '\nAcceso: open <id>'); break;
      case 'open': case 'abrir': navigate(args[0]); break;
      case 'case': case 'ficha': openCase(args[0]); break;
      case 'experiencia': navigate('experiencia'); break;
      case 'formacion': case 'estudios': navigate('formacion'); break;
      case 'certificados': navigate('certificaciones'); break;
      case 'skills': case 'habilidades': navigate('habilidades'); break;
      case 'contact': case 'contacto': navigate('contacto'); break;
      case 'gift':
        line('¡Felicidades has encontrado el comando secreto!','gift');
        confetti();
        break;
      case 'uname': line('Linux arch (terminal simulada del portfolio)'); break;
      case 'pwd': line('/home/alvaro'); break;
      case 'clear': consoleOut.replaceChildren(); break;
      case 'exit': case 'salir': dialog.close(); break;
      default: line('Comando no reconocido. Escribe «help».');
    }
  }
  if (typeof dialog?.showModal === 'function') {
    opener.hidden = false;
    opener.addEventListener('click', () => {
      if (!consoleOut.childElementCount) line('Sesión del portfolio. Escribe «help» para empezar.');
      dialog.showModal();
      field.focus();
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const raw = field.value.trim();
      if (!raw) return;
      if (history.at(-1) !== raw) history.push(raw);
      if (history.length > 50) history.shift();
      cursor = history.length;
      draft = '';
      line('alvaro@arch ~ $ ' + raw,'command');
      field.value = '';
      command(raw);
    });
    field.addEventListener('keydown', event => {
      if (!['ArrowUp','ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'ArrowUp') {
        if (cursor === history.length) draft = field.value;
        cursor = Math.max(0,cursor-1);
      } else cursor = Math.min(history.length,cursor+1);
      field.value = history[cursor] ?? draft;
      field.setSelectionRange(field.value.length,field.value.length);
    });
  }

  let celebration;
  function confetti() {
    if (reduce.matches) return;
    if (celebration?.isConnected) celebration.remove();
    const layer = document.createElement('div');
    layer.className = 'terminal-confetti';
    layer.setAttribute('aria-hidden','true');
    const supportsPopover = typeof layer.showPopover === 'function';
    if (supportsPopover) layer.setAttribute('popover','manual');
    (supportsPopover ? document.body : dialog).append(layer);
    if (supportsPopover) layer.showPopover();
    celebration = layer;
    const palette = ['#76c9f3','#ffd87a','#ed8cad','#97e7bb','#b7aaff'];
    for(let i=0;i<78;i++){
      const piece = document.createElement('i');
      const drift = (Math.random() - .5) * 330;
      piece.style.cssText = '--start:'+Math.random()*100+'vw;--drift:'+drift+'px;--spin:'+(Math.random()*850-425)+'deg;--delay:'+Math.random()*.55+'s;--duration:'+(1.35+Math.random()*1.25)+'s;background:'+palette[i%palette.length];
      layer.append(piece);
    }
    setTimeout(()=>layer.remove(),3300);
  }

  const copy = document.querySelector('[data-copy-email]');
  if (copy) {
    const label = copy.querySelector('[data-copy-label]');
    const status = document.querySelector('[data-copy-status]');
    const fallback = document.querySelector('.copy-fallback');
    const original = label.textContent;
    let reset;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      clearTimeout(reset);
      const email = copy.dataset.copyEmail;
      fallback.hidden = true;
      status.textContent = '';
      let success = false;
      try {
        await navigator.clipboard.writeText(email);
        success = true;
      } catch {
        const field = fallback.querySelector('input');
        fallback.hidden = false;
        field.focus({preventScroll: true});
        field.select();
        try { success = document.execCommand('copy'); } catch { /* selection remains available */ }
        if (success) {
          fallback.hidden = true;
          copy.focus({preventScroll: true});
        }
      }
      label.textContent = success ? 'Correo copiado' : original;
      status.textContent = success ? 'Correo copiado al portapapeles.' : 'No se pudo copiar automáticamente. Selecciona y copia el correo.';
      reset = setTimeout(() => { label.textContent = original; }, 2500);
    });
  }

  const phrase = document.querySelector('.hero-phrase');
  if (phrase) {
    const text = phrase.querySelector('.hero-phrase-text');
    const variants = [text.textContent,'Código que resuelve cosas reales.','Ideas que llegan a pantalla.','Del primer boceto a la primera versión.'];
    const letters = variants.map(value => Array.from(value));
    for (const variant of variants) {
      const reserve = document.createElement('span');
      reserve.className = 'hero-phrase-reserve';
      reserve.textContent = variant;
      phrase.append(reserve);
    }

    let word = 0, count = 0, erasing = false, timer, visible = true;
    const paint = () => { text.textContent = letters[word].slice(0, count).join(''); };

    function step() {
      const length = letters[word].length;
      let delay;
      if (!erasing) {
        count = Math.min(length, count + 1);
        if (count === length) {
          erasing = true;
          delay = 2300;
        } else delay = 62;
      } else {
        count = Math.max(0, count - 1);
        if (count === 0) {
          word = (word + 1) % variants.length;
          erasing = false;
          delay = 375;
        } else delay = 31;
      }
      paint();
      timer = setTimeout(step, delay);
    }

    function sync(){
      clearTimeout(timer);
      phrase.classList.remove('is-typing');
      if(reduce.matches){
        word = 0; count = variants[0].length; erasing = true;
        text.textContent = variants[0];
        return;
      }
      if(document.hidden||!visible)return;
      phrase.classList.add('is-typing');
      paint();
      timer=setTimeout(step,count === variants[word].length ? 1400 : 240);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry])=>{if(visible!==entry.isIntersecting){visible=entry.isIntersecting;sync();}}).observe(phrase);
    }
    document.addEventListener('visibilitychange',sync);
    reduce.addEventListener?.('change',()=>{
      if (!reduce.matches) { word = 0; count = 0; erasing = false; }
      sync();
    });
    sync();
  }

  const filter = document.querySelector('#skill-filter');
  const groups = [...document.querySelectorAll('.skill-group')];
  const toolbar = document.querySelector('.skill-toolbar');
  if (filter && groups.length && toolbar) {
    const pills = toolbar.querySelector('.skill-pills');
    const short = ['Todas','Diseño','Frameworks','DevOps','Editores','Lenguajes','Documentación','Cloud','Bases de datos','Shells','Sistemas'];
    const values = ['',...groups.map(group=>group.dataset.skillCategory)];
    const buttons = values.map((value,i)=>{
      const button = document.createElement('button');
      button.type='button';
      button.value=value;
      button.textContent=short[i]||value;
      button.setAttribute('aria-label',value||'Todas');
      button.setAttribute('aria-pressed',String(i===0));
      button.addEventListener('click',()=>setFilter(value));
      pills.append(button);
      if(i)filter.add(new Option(value,value));
      return button;
    });
    function setFilter(value) {
      let count=0;
      filter.value=value;
      buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.value===value)));
      groups.forEach(group=>{
        group.hidden=!!value&&group.dataset.skillCategory!==value;
        if(!group.hidden)count+=group.querySelectorAll('li').length;
      });
      document.querySelector('#skill-count').textContent=count+' habilidades técnicas visibles.';
      window.ScrollTrigger?.refresh();
    }
    filter.addEventListener('change',()=>setFilter(filter.value));
    toolbar.hidden=false;
  }

  const nav = [...document.querySelectorAll('.bar nav a')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const current = entries.filter(entry => entry.isIntersecting).at(-1);
      if (current) for(const link of nav) {
        if(link.hash === '#' + current.target.id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }, {rootMargin:'-20% 0px -65% 0px'});
    for(const id of ['#inicio','#proyectos','#sobre-mi','#experiencia','#formacion','#certificaciones','#habilidades','#contacto']) observer.observe(document.querySelector(id));
  }
  if (!window.gsap || !window.ScrollTrigger) return;
  const {gsap,ScrollTrigger} = window;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.hero h1 span', {y:24,opacity:0,duration:.72,stagger:.13,clearProps:'all',ease:'power2.out'});
    gsap.utils.toArray('[data-reveal]').forEach(node => {
      if (node.getBoundingClientRect().top < window.innerHeight * .85) return;
      gsap.from(node,{y:23,opacity:0,duration:.58,ease:'power2.out',scrollTrigger:{trigger:node,start:'top 89%',once:true}});
    });
    gsap.to('.scroll-progress',{scaleX:1,ease:'none',scrollTrigger:{trigger:'body',start:'top top',end:'bottom bottom',scrub:true}});
  });
})();
