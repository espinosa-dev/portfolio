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
  const palettes = Object.freeze({arch:'Arch',ambar:'Ámbar',mint:'Menta',dracula:'Drácula',nord:'Nord',mono:'Fósforo blanco'});
  const commands = {
    help:['help','Lista los comandos y lo que hace cada uno.'],
    man:['man <comando>','Consulta la ayuda de un comando.'],
    neofetch:['neofetch','Muestra el perfil del portfolio al estilo Arch.'],
    whoami:['whoami','Dice quién está detrás del portfolio.'],
    projects:['projects','Lista los proyectos y sus identificadores.'],
    tree:['tree','Dibuja el árbol de secciones.'],
    ls:['ls [-a] [-l]','Lista archivos. -a incluye ocultos; -l muestra detalles. Se pueden combinar: ls -la.'],
    cat:['cat <archivo>','Lee un archivo del directorio virtual.'],
    open:['open <id>','Salta a una sección o tarjeta del portfolio.'],
    ficha:['ficha <id>','Abre la ficha técnica de un proyecto.'],
    experiencia:['experiencia','Entra en la trayectoria laboral.'],
    formacion:['formacion','Entra en estudios e idiomas.'],
    certificados:['certificados','Abre la galería de certificaciones y diplomas.'],
    habilidades:['habilidades','Muestra las habilidades.'],
    contact:['contact','Abre las opciones de contacto.'],
    valencia:['valencia','Cuenta un dato personal y enlaza al perfil.'],
    theme:['theme <paleta>','Cambia solo el aspecto de la terminal. theme sin argumentos lista las paletas.'],
    colorblind:['colorblind <modo> <0–100>','Adapta los colores de toda la web. colorblind lista los modos; colorblind off los desactiva.'],
    history:['history','Muestra los últimos comandos.'],
    pwd:['pwd','Muestra la ruta del directorio virtual.'],
    uname:['uname','Muestra el nombre del entorno.'],
    clear:['clear','Limpia la pantalla.'],
    exit:['exit','Cierra la terminal.'],
    bird:['bird','Hace bailar a un pájaro en ASCII.'],
    sl:['sl','Deja pasar una locomotora por la terminal.']
  };
  const names = Object.keys(commands);
  const files = new Map([
    ['leeme.txt','Empieza por neofetch o tree. Si te gusta curiosear, prueba ls -a.'],
    ['.frecuencia','Señal encontrada entre el ruido. Prueba signal para sintonizarla. Pista extra: hay un regalo escondido; su nombre está en inglés.']
  ]);
  const entries = [
    {name:'.',dir:true,links:8}, {name:'..',dir:true,links:3},
    ...[...files].map(([name,value])=>({name,size:new TextEncoder().encode(value).length})),
    ...['contacto','experiencia','formacion','habilidades','proyectos','sobre-mi'].map(name=>({name,dir:true,links:name==='formacion'?3:2}))
  ].sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
  let animation = 0;
  try { const saved = localStorage.getItem('portfolio.terminal.palette.v1'); if (Object.hasOwn(palettes,saved)) dialog.dataset.theme=saved; } catch {}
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
    const slash = String.fromCharCode(92);
    const art = node('pre','term-arch', ['             /'+slash,'            /  '+slash,'           /'+slash+'   '+slash,'          /      '+slash,'         /   ,,   '+slash,'        /   |  |  -'+slash,'       /_,-'+String.fromCharCode(39)+'    '+String.fromCharCode(39)+'-._'+slash].join('\n'));
    art.setAttribute('aria-hidden','true');
    const copy = node('div','term-fetch-copy');
    copy.append(node('b','','alvaro@espinosadev'),node('div','terminal-dim','──────────────────'));
    for (const [label,value] of [['Perfil','Álvaro Espinosa Montesinos'],['Host','Portfolio · Valencia'],['Entorno','Arch inspirado / web'],['Formación','Desarrollo de Aplicaciones Multiplataforma'],['Stack','HTML · CSS · JS · Java'],['Proyectos',String(projects.length)],['Tema',palettes[dialog.dataset.theme] || palettes.arch]]) {
      const row = node('div'); row.append(node('strong','term-fetch-label',label+': '),document.createTextNode(value)); copy.append(row);
    }
    const swatches = node('div','term-swatches'); swatches.setAttribute('aria-hidden','true');
    for(let i=0;i<6;i++)swatches.append(node('i'));
    copy.append(swatches);panel.append(art,copy);show(panel);
  }
  function help(key) {
    const record = key && Object.hasOwn(commands,key) ? commands[key] : null;
    if (key && !record) return line('No hay manual para ese comando. Escribe help.','terminal-dim');
    const list = node('dl','term-help');
    for (const [usage,desc] of (record ? [record] : Object.values(commands))) {
      const row = node('div'); row.append(node('dt','',usage),node('dd','',desc)); list.append(row);
    }
    show(list);
  }
  function listFiles(args) {
    if(args.some(arg=>!/^-[al]+$/.test(arg)))return line('Uso: ls [-a] [-l]. Ejemplo: ls -la.','terminal-dim');
    const flags=args.join(''), all=flags.includes('a'), detailed=flags.includes('l');
    const visible=entries.filter(item=>all||!item.name.startsWith('.'));
    if(detailed){
      const rows=visible.map(item=>[item.dir?'dr-xr-xr-x':'-r--r--r--',String(item.links||1).padStart(2),'alvaro users',String(item.dir?4096:item.size).padStart(4),'dic 14 12:00',item.name].join(' '));
      block('total '+visible.reduce((sum,item)=>sum+(item.dir?4:Math.ceil(item.size/4096)*4),0)+'\n'+rows.join('\n'));
      return;
    }
    const row=node('p','term-files');
    for(const entry of visible)row.append(node('span',entry.dir?'highlight':'',entry.name));
    show(row);
  }
  function animate(kind) {
    clearInterval(animation);
    const train=['     o  o  o','   ____      ______','  _|__|_|====|_[]_|',' /_o--o________o-o_'];
    const bird=[['  \\   /',' ( • v • )',' /  \u266b  \\','    / \\'],['   /  \\',' ( • v • )',' <   ♫   >','    \\ /'],['   /   \\',' ( • v • )','  \\  ♫  /','    / \\']];
    const isBird=kind==='bird';
    const stage=node('pre','term-toy');stage.setAttribute('aria-hidden','true');
    line(isBird?'Pájaro bailando.':'Locomotora en camino.','terminal-dim');show(stage);
    let t=0;
    const draw=()=>{
      if(!dialog.open||!stage.isConnected){clearInterval(animation);return;}
      if(isBird)stage.textContent=bird[t%bird.length].join('\n');
      else{const span=36,pad=reduce.matches?0:span-t;stage.textContent=train.map(row=>(' '.repeat(span)+row+' '.repeat(span)).slice(span-pad,span-pad+span)).join('\n');}
      if(++t>(isBird?20:52))clearInterval(animation);
    };draw();if(!reduce.matches)animation=setInterval(draw,isBird?145:70);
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
      case 'ayuda': case 'help': help(); break;
      case 'man': help(key || 'help'); break;
      case 'neofetch': profile(); break;
      case 'whoami': case 'about': line('Álvaro Espinosa Montesinos · Desarrollo web y software · Valencia.'); break;
      case 'projects': case 'proyectos':
        block(projects.map(p=>p.dataset.project.padEnd(13)+' '+p.querySelector('h3').textContent).join('\n'));
        line('Abre una ficha con: ficha <id>','terminal-dim');
        break;
      case 'tree':
        block('~/portfolio\n├── sobre-mi\n├── proyectos\n'+projects.map((p,i)=>'│   '+(i===projects.length-1?'└── ':'├── ')+p.dataset.project).join('\n')+'\n├── experiencia\n├── formacion\n│   └── certificaciones\n├── habilidades\n└── contacto');
        break;
      case 'ls': listFiles(args); break;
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
        if(!key||!Object.hasOwn(palettes,key)){line('Paletas: '+Object.keys(palettes).join(', ')+'. Ejemplo: theme nord.');break;}
        dialog.dataset.theme=key;
        try { localStorage.setItem('portfolio.terminal.palette.v1',key); } catch {}
        line('Paleta '+palettes[key]+' activada.','highlight');break;
      case 'colorblind': {
        const app=window.PortfolioAppearance;
        if(!app){line('No se pudo cargar el selector de apariencia.','terminal-dim');break;}
        if(!key){const {mode,level}=app.colorblind;line('Modos: '+app.modes.join(', ')+'. Intensidad: 0–100.');line('Actual: '+mode+' '+level+'%. Ejemplo: colorblind deuteranopia 80.');break;}
        const level=args.length===2&&/^\d{1,3}$/.test(args[1])?Number(args[1]):NaN;
        const ok=(key==='off'&&args.length===1)?app.setColorblind('off'):Number.isFinite(level)&&app.modes.includes(key)&&app.setColorblind(key,level);
        if(!ok){line('Uso: colorblind <modo> <0–100> o colorblind off.','terminal-dim');break;}
        const state=app.colorblind;
        line(state.level?'Paleta '+state.mode+' al '+state.level+'% en todo el portfolio.':'Paleta habitual restaurada.','highlight');break;
      }
      case 'bird': case 'pajaro': animate('bird'); break;
      case 'sl': case 'tren': animate('train'); break;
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
      line('Arch · espinosadev_','highlight');
      line('Escribe help para ver los comandos.','terminal-dim');
    }
    field.focus();
  });
  dialog.querySelector('.terminal-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{stopSignal();clearInterval(animation);confettiLayer?.remove();});
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  form.addEventListener('submit',event=>{event.preventDefault();submit(field.value);});
  field.addEventListener('keydown',event=>{
    if(event.key==='Tab'&&!event.shiftKey&&field.value.trim()){
      const raw=normalize(field.value);
      const split=raw.indexOf(' ');
      const head=split<0?'':raw.slice(0,split), prefix=split<0?raw:raw.slice(split+1);
      const pool=head==='open'?[...sections.keys()]:head==='ficha'?projects.map(p=>p.dataset.project):head==='cat'?[...files.keys()]:head==='theme'?Object.keys(palettes):head==='colorblind'?[...(window.PortfolioAppearance?.modes || []),'off']:!head?names:[];
      const matches=pool.filter(x=>x.startsWith(prefix));
      if(matches.length===1&&(matches[0]!==prefix||(!head&&['open','ficha','cat','theme','colorblind'].includes(prefix)))){
        event.preventDefault();
        field.value=(head?head+' ':'')+matches[0]+(!head&&['open','ficha','cat','theme','colorblind'].includes(matches[0])?' ':'');
      }else if(matches.length>1){
        event.preventDefault();
        let shared=matches[0];
        while(!matches.every(name=>name.startsWith(shared))) shared=shared.slice(0,-1);
        if(shared.length>prefix.length)field.value=(head?head+' ':'')+shared;
        else line(matches.join('  '),'terminal-dim');
      }
      return;
    }
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='l'){event.preventDefault();output.replaceChildren();return;}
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
