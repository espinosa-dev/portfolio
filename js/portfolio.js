(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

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
