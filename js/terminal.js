(() => {
  'use strict';
  const dialog = document.querySelector('#terminal');
  const opener = document.querySelector('.terminal-opener');
  const output = document.querySelector('#terminal-output');
  const field = document.querySelector('#command');
  const form = document.querySelector('.terminal-form');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!opener || !output || !field || !form || typeof dialog?.showModal !== 'function') return;
  const projects = [...document.querySelectorAll('[data-project]')];
  const sections = new Map([
    ...['inicio','proyectos','sobre-mi','experiencia','formacion','certificaciones','habilidades','contacto'].map(id=>[id,'#'+id]),
    ...projects.map(project=>[project.dataset.project,'#'+project.id])
  ]);
  const names = ['help','man','neofetch','whoami','projects','tree','ls','cat','open','ficha','experiencia','formacion','certificados','habilidades','contact','valencia','theme','history','pwd','uname','clear','exit'];
  const files = new Map([
    ['leeme.txt','Esto es una terminal simulada, no una consola del sistema. Empieza por neofetch o tree. Si te gusta curiosear, ls -a también funciona.'],
    ['.frecuencia','Señal encontrada entre el ruido. Prueba signal para sintonizarla. Pista extra: hay un regalo escondido; su nombre está en inglés.']
  ]);
  const manuals = new Map([
    ['open','open <id>   Salta a una sección o tarjeta. Ejemplo: open certificaciones.'],
    ['ficha','ficha <id>   Abre la ficha técnica. Usa projects para ver los identificadores.'],
    ['cat','cat <archivo>   Lee un archivo ficticio. Prueba ls -a para ver los ocultos.'],
    ['theme','theme arch | theme ambar   Cambia la paleta de la terminal sin tocar el resto de la web.'],
    ['neofetch','neofetch   Dibuja la ficha de este portfolio. No detecta datos del ordenador.']
  ]);
  const history = [];
  let cursor = 0, draft = '', signalTimer = 0, confettiLayer;
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  function node(tag, name, value) {
    const element = document.createElement(tag);
    if (name) element.className = name;
    if (value) element.textContent = value;
    return element;
  }
  function show(element) {
    output.append(element);
    while (output.childElementCount > 100) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
  }
  const line = (value, name) => show(node('p',name,value));
  const block = value => show(node('pre','',value));

  function profile() {
    const panel = node('div','term-profile');
    const art = node('pre','', ['      /\\','     /  \\','    / /\\ \\','   / /  \\ \\','  /_/    \\_\\'].join('\n'));
    art.setAttribute('aria-hidden','true');
    const copy = node('div');
    copy.append(node('b','','Álvaro Espinosa Montesinos'));
    for (const [label,value] of [['Perfil','Desarrollo web y software'],['Base','Valencia'],['Formación','Desarrollo de Aplicaciones Multiplataforma'],['Entorno','Arch inspirado · sesión simulada']]) {
      const row = node('div');
      row.append(node('span','terminal-dim',label+': '),document.createTextNode(value));
      copy.append(row);
    }
    panel.append(art,copy);
    show(panel);
  }
  function section(key, detail = false) {
    const selector = sections.get(key);
    const target = selector && document.querySelector(selector);
    if (!target) return line('No encontré ese destino. Usa projects o tree para ver los nombres.','terminal-dim');
    if (detail) {
      const link = target.querySelector('.project-link');
      if (!link) return line('Ese destino no tiene ficha. Prueba ficha yourtool-web.','terminal-dim');
      window.location.assign(link.href);
      return;
    }
    dialog.close();
    target.setAttribute('tabindex','-1');
    window.history.pushState(null,'',selector);
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
  }
  function stopSignal() {
    clearTimeout(signalTimer);
    dialog.classList.remove('is-signal');
  }
  function gift() {
    line('¡Felicidades has encontrado el comando secreto!','gift');
    if (reduce.matches) return;
    confettiLayer?.remove();
    const layer = node('div','terminal-confetti');
    layer.setAttribute('aria-hidden','true');
    const pop = typeof layer.showPopover === 'function';
    if (pop) layer.setAttribute('popover','manual');
    (pop ? document.body : dialog).append(layer);
    if (pop) layer.showPopover();
    confettiLayer = layer;
    const palette = ['#76c9f3','#ffd87a','#ed8cad','#97e7bb','#b7aaff'];
    for(let i=0;i<60;i++){
      const piece = node('i');
      const drift = (Math.random() - .5) * 270;
      piece.style.cssText = '--start:'+Math.random()*100+'vw;--drift:'+drift+'px;--spin:'+(Math.random()*700-350)+'deg;--delay:'+Math.random()*.42+'s;--duration:'+(1.25+Math.random()*1.1)+'s;background:'+palette[i%palette.length];
      layer.append(piece);
    }
    setTimeout(()=>layer.remove(),3000);
  }
  function execute(raw) {
    const [cmd,...args] = normalize(raw).split(/\s+/);
    const key = args[0];
    switch(cmd) {
      case 'ayuda': case 'help':
        block('EXPLORAR\n  projects · tree · open <id> · ficha <id>\n  experiencia · formacion · certificados · habilidades · contact\n\nCONOCER\n  neofetch · whoami · valencia · cat leeme.txt\n\nTERMINAL\n  man <comando> · ls · history · theme arch | ambar\n  uname · pwd · clear · exit');
        break;
      case 'man': line(manuals.get(key) ?? 'Manual disponible: man open, man ficha, man cat, man theme, man neofetch.'); break;
      case 'neofetch': profile(); break;
      case 'whoami': case 'about': line('Álvaro Espinosa Montesinos · Desarrollo web y software · Valencia.'); break;
      case 'projects': case 'proyectos':
        block(projects.map(p=>p.dataset.project.padEnd(13)+' '+p.querySelector('h3').textContent).join('\n'));
        line('Abre una ficha con: ficha <id>','terminal-dim');
        break;
      case 'tree':
        block('~/portfolio\n├── sobre-mi\n├── proyectos\n'+projects.map((p,i)=>'│   '+(i===projects.length-1?'└── ':'├── ')+p.dataset.project).join('\n')+'\n├── experiencia\n├── formacion\n│   └── certificaciones\n├── habilidades\n└── contacto');
        break;
      case 'ls':
        line(args.includes('-a') ? 'leeme.txt  .frecuencia  proyectos/  formacion/' : 'leeme.txt  proyectos/  formacion/');
        break;
      case 'cat': line(files.get(key) ?? 'No existe ese archivo en el portfolio. Prueba ls.'); break;
      case 'open': case 'abrir': section(key); break;
      case 'ficha': case 'case': section(key,true); break;
      case 'experiencia': section('experiencia'); break;
      case 'formacion': case 'estudios': section('formacion'); break;
      case 'certificados': section('certificaciones'); break;
      case 'skills': case 'habilidades': section('habilidades'); break;
      case 'contact': case 'contacto': section('contacto'); break;
      case 'valencia': {
        line('VALENCIA · Entre código y kilómetros','highlight');
        line('Mi sitio para desconectar: salir a correr por el Turia. De vuelta al escritorio, toca convertir ideas en cosas que se puedan usar.');
        const anchor = node('a','','Conóceme mejor ↗');
        anchor.href = './conoceme.html';
        show(anchor);
        break;
      }
      case 'theme':
        if (!['arch','ambar'].includes(key)) { line('Paletas: theme arch / theme ambar'); break; }
        dialog.dataset.theme = key;
        line('Paleta '+(key==='ambar'?'ámbar':'Arch azul')+' activada.','highlight');
        break;
      case 'history': block(history.slice(-12).map((text,i,list)=>String(history.length-list.length+i+1).padStart(2,' ')+'  '+text).join('\n')); break;
      case 'signal':
        stopSignal();
        line('Frecuencia 39.47 · Señal de València recibida.','highlight');
        line('Abre valencia para seguir la pista.','terminal-dim');
        if(!reduce.matches){
          requestAnimationFrame(()=>{if(dialog.open&&!reduce.matches)dialog.classList.add('is-signal');});
          signalTimer=setTimeout(stopSignal,3750);
        }
        break;
      case 'gift': gift(); break;
      case 'uname': line('Arch Linux · entorno simulado, sin acceso al dispositivo'); break;
      case 'pwd': line('/home/alvaro/portfolio'); break;
      case 'clear': output.replaceChildren(); break;
      case 'exit': case 'salir': dialog.close(); break;
      default: {
        const guess=names.find(name=>name.startsWith(cmd.slice(0,Math.max(2,cmd.length-1))));
        line(guess ? 'Comando no reconocido. ¿Querías escribir '+guess+'?' : 'No reconozco ese comando. Escribe help.','terminal-dim');
      }
    }
  }
  function submit(raw) {
    const text = raw.trim();
    if (!text) return;
    if (history.at(-1)!==text) history.push(text);
    if (history.length>60) history.shift();
    cursor=history.length;
    draft='';
    line('alvaro@arch ~ $ '+text,'command');
    field.value='';
    execute(text);
  }
  opener.hidden=false;
  opener.addEventListener('click',()=>{
    dialog.showModal();
    if (!output.childElementCount) {
      line('Sesión iniciada · espinosadev_','highlight');
      line('Explora el portfolio desde aquí. Escribe un comando o pulsa una sugerencia.');
    }
    field.focus();
  });
  dialog.querySelector('.terminal-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{stopSignal();confettiLayer?.remove();});
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  dialog.querySelectorAll('[data-terminal-command]').forEach(button=>button.addEventListener('click',()=>{
    submit(button.dataset.terminalCommand);
    if(dialog.open)field.focus();
  }));
  form.addEventListener('submit',event=>{event.preventDefault();submit(field.value);});
  field.addEventListener('keydown',event=>{
    if(event.key==='Tab'&&!event.shiftKey&&field.value.trim()){
      const raw=normalize(field.value);
      const split=raw.indexOf(' ');
      const head=split<0?'':raw.slice(0,split), prefix=split<0?raw:raw.slice(split+1);
      const pool=head==='open'?[...sections.keys()]:head==='ficha'?projects.map(p=>p.dataset.project):head==='cat'?[...files.keys()]:head==='theme'?['arch','ambar']:!head?names:[];
      const matches=pool.filter(x=>x.startsWith(prefix));
      if(matches.length===1&&(matches[0]!==prefix||(!head&&['open','ficha','cat','theme'].includes(prefix)))){
        event.preventDefault();
        field.value=(head?head+' ':'')+matches[0]+(!head&&['open','ficha','cat','theme'].includes(matches[0])?' ':'');
      }else if(matches.length>1){
        event.preventDefault();
        let shared=matches[0];
        while(!matches.every(name=>name.startsWith(shared))) shared=shared.slice(0,-1);
        if(shared.length>prefix.length)field.value=(head?head+' ':'')+shared;
        else line(matches.join('  '),'terminal-dim');
      }
      return;
    }
    if(!['ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='ArrowUp'){
      if(cursor===history.length)draft=field.value;
      cursor=Math.max(0,cursor-1);
    }else cursor=Math.min(history.length,cursor+1);
    field.value=history[cursor]??draft;
    field.setSelectionRange(field.value.length,field.value.length);
  });
})();
