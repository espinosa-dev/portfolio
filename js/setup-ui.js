(() => {
  const script = document.currentScript;
  const root = document.querySelector('[data-setup]');
  if (!root) return;
  const enter=root.querySelector('[data-enter]'), exit=root.querySelector('[data-exit]');
  const viewStatus=root.querySelector('[data-view-status]'), preview=root.querySelector('[data-preview]');
  const enterLabel=root.querySelector('[data-enter-label]'), canvasHost=root.querySelector('[data-canvas]');
  const selection=root.querySelector('[data-selection-status]');
  const shortcuts=root.querySelector('[data-shortcuts]');
  const details=[...root.querySelectorAll('[data-card]')], buttons=[...root.querySelectorAll('[data-choice]')];
  let model, mode='desk', selected='desk';
  const narrow=matchMedia('(max-width: 850px)'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const whiteboard=window.PortfolioWhiteboard?.create(root.querySelector('[data-card=whiteboard]'), canvas=>model?.setWhiteboard?.(canvas));
  function display(id, fromScene=false, announce=true) {
    const card=details.find(item=>item.dataset.card===id);
    if(!card)return;
    selected=id;
    details.forEach(item=>{item.hidden=item!==card;});
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.choice===id)));
    model?.select(id);
    if(announce)selection.textContent=card.querySelector('h2').textContent;
    if(fromScene && narrow.matches && id!=='desk'){
      card.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'});
    }
  }
  function select(id, fromScene=false) {
    if(id==='tower' && mode==='desk') {
      setMode('inside',fromScene);
      return;
    }
    display(id,fromScene);
  }
  function updateHint() {
    root.querySelector('[data-hint]').textContent=!model
      ? 'Puedes consultar las fichas en la lista.'
      : (mode==='inside'?'Pulsa una pieza. Esc para volver.':'Pulsa un objeto o arrastra para girar.');
  }
  function setMode(next, fromScene=false) {
    mode=next;
    root.dataset.mode=mode;
    const inside=mode==='inside';
    enter.hidden=inside;exit.hidden=!inside;
    root.querySelector('[data-desk-controls]').hidden=inside;
    root.querySelector('[data-inside-controls]').hidden=!inside;
    root.querySelector('[data-view-name]').textContent=inside?'VISTA / INTERIOR DEL PC':'VISTA / ESCRITORIO';
    root.querySelector('[data-panel-label]').textContent=inside?'02 / PIEZAS Y FICHAS':'01 / ESCRITORIO';
    model?.setMode(mode);
    updateHint();
    display(inside?'tower':'desk',fromScene);
  }
  enter.addEventListener('click',()=>{select('tower');exit.focus({preventScroll:true});});
  exit.addEventListener('click',()=>{setMode('desk');enter.focus({preventScroll:true});});
  buttons.forEach(button=>button.addEventListener('click',()=>select(button.dataset.choice)));
  root.addEventListener('keydown',event=>{
    if(event.key==='Escape' && mode==='inside'){event.preventDefault();exit.click();}
  });
  const sceneScript=document.createElement('script');
  sceneScript.src=script.dataset.sceneSrc;
  function showFallback() {
    canvasHost.replaceChildren();
    model=undefined;
    preview.hidden=false;
    shortcuts.open=true;
    viewStatus.textContent='Este navegador no pudo abrir el 3D. Las fichas siguen disponibles.';
    updateHint();
  }
  sceneScript.onerror=showFallback;
  sceneScript.onload=()=>{
    try {
      model=window.PortfolioSetup3D.mountSetup(canvasHost,{pick:id=>select(id,true),project:()=>{}});
      model.setMode(mode);
      model.select(selected);
      if(whiteboard?.canvas)model.setWhiteboard?.(whiteboard.canvas);
      root.dataset.rendered='true';
      preview.hidden=true;
      enterLabel.textContent='Explorar el PC';
      if(!shortcuts.contains(document.activeElement))shortcuts.open=false;
      updateHint();
    } catch {showFallback();}
  };
  document.head.append(sceneScript);
})();
