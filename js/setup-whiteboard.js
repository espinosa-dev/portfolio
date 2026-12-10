(() => {
  function create(card, repaint) {
    if (!card) return;
    const canvas=card.querySelector('[data-board-canvas]');
    const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    if(!ctx)return;
    const status=card.querySelector('[data-board-status]');
    const colors=[...card.querySelectorAll('[data-ink]')];
    const undo=card.querySelector('[data-undo]'), clear=card.querySelector('[data-clear]');
    const form=card.querySelector('[data-board-form]'), input=form.querySelector('input');
    const storageKey='espinosadev-setup-whiteboard-v1';
    const blank='#faf9f2';
    const history=[];
    let color='#1b3361', erase=false, stroke=null, revision=0, linesY=38;
    function empty() {
      ctx.fillStyle=blank;ctx.fillRect(0,0,canvas.width,canvas.height);linesY=38;
    }
    function changed(message) {
      revision++;
      repaint(canvas);
      try {localStorage.setItem(storageKey,JSON.stringify({image:canvas.toDataURL('image/png'),linesY}));} catch { /* still available until navigation */ }
      if(message)status.textContent=message;
    }
    function save() {
      history.push({pixels:ctx.getImageData(0,0,canvas.width,canvas.height),linesY});
      if(history.length>12)history.shift();
      undo.disabled=false;
    }
    function restore() {
      const previous=history.pop();
      if(!previous)return;
      ctx.putImageData(previous.pixels,0,0);linesY=previous.linesY;
      undo.disabled=!history.length;
      changed('Último cambio deshecho.');
    }
    function point(event) {
      const r=canvas.getBoundingClientRect();
      return [(event.clientX-r.left-canvas.clientLeft)*canvas.width/canvas.clientWidth,(event.clientY-r.top-canvas.clientTop)*canvas.height/canvas.clientHeight];
    }
    function mark(from,to) {
      ctx.strokeStyle=erase?blank:color;
      ctx.lineWidth=erase?23:5;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(...from);ctx.lineTo(...to);ctx.stroke();
    }
    canvas.addEventListener('pointerdown',event=>{
      if(!event.isPrimary||event.button!==0||stroke)return;
      event.preventDefault();save();
      const p=point(event);
      stroke={id:event.pointerId,p};
      canvas.setPointerCapture(event.pointerId);
      mark(p,[p[0]+.1,p[1]+.1]);repaint(canvas);
    });
    canvas.addEventListener('pointermove',event=>{
      if(stroke?.id!==event.pointerId)return;
      const p=point(event);
      mark(stroke.p,p);stroke.p=p;repaint(canvas);
    });
    function finish(event) {if(stroke?.id!==event.pointerId)return;stroke=null;changed();}
    for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,finish);
    colors.forEach(button=>button.addEventListener('click',()=>{
      erase=button.dataset.ink==='erase';
      if(!erase)color=button.dataset.ink;
      canvas.dataset.erase=String(erase);
      colors.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    }));
    undo.addEventListener('click',restore);
    clear.addEventListener('click',()=>{save();empty();changed('Pizarra limpia. Puedes deshacer este cambio.');});
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const text=input.value.trim();
      if(!text)return;
      const max=canvas.width-48, wrapped=[];
      ctx.font='600 25px system-ui, sans-serif';
      let line='';
      for(const ch of Array.from(text)) {
        if(line && ctx.measureText(line+ch).width>max){wrapped.push(line.trimEnd());line=ch.trimStart();}
        else line+=ch;
      }
      if(line)wrapped.push(line);
      if(linesY+(wrapped.length-1)*35>canvas.height-16){status.textContent='No hay más espacio para notas. Deshaz el último cambio o limpia la pizarra.';return;}
      save();ctx.fillStyle=color;
      for(const value of wrapped){ctx.fillText(value,24,linesY);linesY+=35;}
      input.value='';
      changed('Nota añadida a la pizarra.');
    });
    empty();
    try {
      const stored=JSON.parse(localStorage.getItem(storageKey)||'null');
      if(typeof stored?.image==='string' && stored.image.startsWith('data:image/png;base64,') && stored.image.length<1000000) {
        const image=new Image(), originalRevision=revision;
        image.onload=()=>{
          if(originalRevision!==revision||stroke)return;
          ctx.drawImage(image,0,0,canvas.width,canvas.height);
          if(Number.isFinite(stored.linesY))linesY=Math.max(38,Math.min(canvas.height+35,stored.linesY));
          repaint(canvas);
        };
        image.src=stored.image;
      }
    } catch { /* fresh board */ }
    return {canvas};
  }
  window.PortfolioWhiteboard={create};
})();
