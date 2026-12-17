/* Introduction to complex numbers. All graphics are computed in the page. No responses leave the device. */
(() => {
  'use strict';
  const paper = document.querySelector('#complex-intro #complex-paper');
  if (!paper || !paper.attachShadow || document.getElementById('complex-explorer')) return;
  const host = document.createElement('div');
  host.id = 'complex-explorer';
  const root = host.attachShadow({mode:'open'});
  const $ = sel => root.querySelector(sel);
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  const scriptURL = new URL(document.currentScript.src);
  css.href = new URL('complex-intro.css'+scriptURL.search, scriptURL);
  const panel = document.createElement('main');
  panel.setAttribute('aria-label','Explore complex numbers');
  panel.innerHTML = `
    <header>
      <span id="step"></span>
      <div><button class="plain" data-do="reset">Restart</button>
      <button class="plain" data-do="wide">Full screen</button></div>
    </header>
    <h2 tabindex="-1"></h2>
    <div id="body"></div>
    <footer><button data-do="back">← Back</button>
      <button class="primary" data-do="next"></button></footer>`;
  root.append(css, panel);
  const plot = '<div data-plot></div>';
  const note = '<div class="note" role="status" aria-atomic="true"></div>';
  const num = n => String(n).replace('-', '−');
  const imag = b => (b < 0 ? '−' : '') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i';
  function complex(a,b) {
    if (!b) return num(a);
    if (!a) return imag(b);
    return num(a) + (b < 0 ? ' − ' : ' + ') + imag(Math.abs(b));
  }
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const options = (key,items) => '<div class="row">' + items.map(([k,label]) =>
    `<button data-set="${key}" value="${k}">${label}</button>`).join('') + '</div>';
  const range = (name,label,min,max) => `<label><span>${label}</span>
    <input type="range" min="${min}" max="${max}" step="1" data-range="${name}">
    <b aria-hidden="true"></b></label>`;
  const line = (x,y,u,v,cls='grid') =>
    `<path class="${cls}" d="M${x} ${y}L${u} ${v}" fill="none"/>`;
  const text = (x,y,s,cls='',anchor='middle') =>
    `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
  const dot = (x,y,r=7) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--rust)" stroke="white" stroke-width="2.5"/>`;
  const guide = (x,y,u,v) =>
    `<path stroke="var(--rust)" stroke-dasharray="5 5" stroke-width="2" d="M${x} ${y}L${u} ${v}"/>`;
  function svg(height,description,content) {
    return `<svg role="img" aria-label="${description}" viewBox="0 0 520 ${height}">${content}</svg>`;
  }
  const x0=228, y0=184, dx=78, dy=38;
  function squareGraph(c, movable=true) {
    const y=y0-dy*c;
    let g='';
    for (let k=-2;k<=2;k++) {
      const x=x0+k*dx;
      g+=line(x,16,x,274)+text(x-(k?0:12),y0+23,num(k));
    }
    for (let k=-2;k<=4;k++) g+=line(16,y0-k*dy,444,y0-k*dy);
    g+=`<path class="axis" d="M12 184H448l-9 -5m9 5l-9 5M228 277V10l-5 9m5 -9l5 9"/>`;
    g+=text(456,169,'x','math')+text(245,20,'y','math');
    g+=text(42,60,'Q2','quad')+text(406,60,'Q1','quad')+
       text(42,247,'Q3','quad')+text(406,247,'Q4','quad');
    // Quadratic Bézier for x from -2.1 to +2.1, with the vertex at (0,0).
    const h = 2.1*2.1*dy;
    g+=`<path class="curve" d="M${x0-2.1*dx} ${y0-h}Q${x0} ${y0+h} ${x0+2.1*dx} ${y0-h}"/>`;
    g+=text(146,c===4?66:44,'y = x²','math cool');
    g+=`<path stroke="var(--rust)" stroke-width="3.5" stroke-dasharray="11 6" d="M12 ${y}H431"/>`;
    if(movable)g+=`<circle cx="431" cy="${y}" r="11" fill="var(--rust)"/>
        <path stroke="white" stroke-width="2" fill="none" d="M427 ${y-2}l4 -4 4 4M427 ${y+2}l4 4 4 -4"/>`;
    g+=text(483,y+7,'y='+num(c),'math hot');
    if(c>=0) {
      for (const x of c ? [x0-dx*Math.sqrt(c),x0+dx*Math.sqrt(c)] : [x0])
        g+=guide(x,y,x,y0)+dot(x,y,8);
    }
    return svg(290, `The graph of y equals x squared. The line at ${num(c)} meets it at ${c>0?'two points':c===0?'the origin':'no points'}.`, g);
  }

  // Use indices for stepping, but the actual values for positions and snapping.
  const reals = [
    [-1,'−1','Integer','(−1)² = 1'],
    [0,'0','Whole number','0² = 0'],
    [1/Math.PI,'1/π','Irrational number','(1/π)² = 1/π²'],
    [1/Math.E,'1/e','Irrational number','(1/e)² = 1/e²'],
    [0.5,'½','Rational number','(½)² = ¼'],
    [1,'1','Natural number','1² = 1'],
    [Math.SQRT2,'√2','Irrational number','(√2)² = 2'],
    [2,'2','Natural number','2² = 4'],
    [Math.E,'e','Irrational number','e²'],
    [Math.PI,'π','Irrational number','π²'],
    [4,'4','Natural number','4² = 16'],
    [6,'6','Natural number','6² = 36'],
    [Math.E ** 2,'e²','Irrational number','(e²)² = e⁴']
  ];
  const realMin=-2, realMax=8;
  const position = n => 100*(n-realMin)/(realMax-realMin)+'%';
  function realLine() {
    let ticks='';
    for(let i=realMin;i<=realMax;i++)
      ticks+=`<span class="tick" style="left:${position(i)}">${num(i)}</span>`;
    const stops=reals.map(([n])=>`<span class="stop" style="left:${position(n)}"></span>`).join('');
    return `<div data-plot data-drag="real">
      <div class="real-scale">
        <div class="real-axis" aria-hidden="true">${ticks}${stops}</div>
        <div class="real-handle" tabindex="0" role="slider" aria-label="Real number"
          aria-valuemin="0" aria-valuemax="${reals.length-1}"></div>
      </div>
    </div>
    <div class="real-controls">
      <button data-step="-1" aria-label="Previous real number">‹</button>
      ${note}
      <button data-step="1" aria-label="Next real number">›</button>
    </div>`;
  }
  function selectReal(index) {
    index=clamp(index,0,reals.length-1);
    if(index===state.real)return;
    state.real=index;
    paint();
  }

  // A single unit length on both axes. Axis ticks are numerical components.
  const cx=260,cy=176,unit=42;
  function plane(a,b,pair) {
    let g='';
    for(let k=-3;k<=3;k++) {
      const y=cy-k*unit, x=cx+k*unit;
      g+=line(x,34,x,318)+line(cx-3.5*unit,y,cx+3.5*unit,y);
    }
    g+='<path class="axis" d="M93 176H427l-9 -5m9 5l-9 5M260 332V23l-5 9m5 -9l5 9"/>';
    g+=text(439,183,'Real','cool','start')+text(277,20,'Imaginary','cool','start');
    for(let k=-3;k<=3;k++){
      const y=cy-k*unit, x=cx+k*unit;
      g+=line(x,cy-5,x,cy+5,'axis')+text(x-(k?0:15),cy+25,num(k));
      if(k)g+=line(cx-5,y,cx+5,y,'axis')+text(cx-13,y+6,num(k),'','end');
    }
    if(pair) {
      for(const v of [b,-b]) {
        const y=cy-unit*v;
        g+=dot(cx,y,9)+text(cx+21,y+7,imag(v),'hot math','start');
      }
      const distance = b === 1 ? 'one unit' : b + ' units';
      const name = b === 1 ? 'i' : b + ' i';
      return svg(349,`Argand diagram. ${name} is ${distance} above zero. Minus ${name} is ${distance} below zero.`,g);
    }
    const x=cx+a*unit, y=cy-b*unit;
    if(a&&b)g+=guide(x,cy,x,y)+guide(cx,y,x,y);
    g+=dot(x,y,9);
    return svg(349,`Argand diagram. ${complex(a,b)} at (${num(a)}, ${num(b)}).`,g);
  }

  const initial = () => ({level:1,real:reals.findIndex(([n])=>n===0),scale:1,a:0,b:0,target:0});
  let state=initial(), stage=0;
  const targets=[[2,1],[-2,1],[1,-2],[-1,-3],[0,-1],[3,0]];
  const titles=['Can a square be negative?', 'Solve z² = −1', 'A new number',
    'Does its opposite work too?', 'Where can we put i?', 'Give i a direction',
    'How far from zero?', 'Plot a complex number'];
  const parts=[1,2,2,2,3,3,4,5];
  const nextButton=$('[data-do="next"]');
  function show(k,focus=true) {
    stage=k;
    $('#step').textContent=`${parts[k]} of 5`;
    $('h2').textContent=titles[k];
    $('[data-do="back"]').hidden=k===0;
    $('footer').style.justifyContent=k===0?'flex-end':'space-between';
    const body=$('#body');
    body.dataset.stage=k;
    switch(k) {
      case 0:
        body.innerHTML=`<p>Drag the dashed line down or choose a height. How many times does it meet the curve?</p>
          ${plot}${options('level',[[1,'y = 1'],[0,'y = 0'],[-1,'y = −1']])}
          ${range('level','Height',-2,4)}${note}`;
        $('[data-plot]').dataset.drag='level';
        break;
      case 1:
        body.innerHTML=`<p>We need a number whose square is −1. Could a negative number work?</p>
          <div data-plot>${squareGraph(-1,false)}</div>
          <div class="note"><strong>Even (−1) × (−1) gives +1.</strong>
          Every real square is at least zero. That rules out every point on the real number line.</div>
          <p>Here <i>z</i> stands for the number we want. What if we allow a new kind of number?</p>`;
        break;
      case 2:
        body.innerHTML=`<p>Keep all the real numbers. Give one solution of <i>z</i>² = −1 a name.</p>
          <div class="reveal"><strong>The imaginary unit</strong>
          <div class="big" aria-label="i squared equals negative one"><i>i</i>² = −1</div>
          <div class="math"><i>i</i> × <i>i</i> = −1</div></div>
          <p><strong>Stop for a moment. We’ve just done something extraordinary.</strong> We’ve found a solution to an equation that no real number can solve.</p>
          <p>When we squared 1 and −1 we got the same answer. Predict what happens if we square −<i>i</i>.</p>`;
        break;
      case 3:
        body.innerHTML=`<div class="reveal">
          <div class="math">(−<i>i</i>)² = (−1)² × <i>i</i>²</div>
          <div class="math">= 1 × (−1)</div>
          <div class="math">= −1</div></div>
          <div class="note"><strong>Two solutions to <i>z</i>² = −1</strong>
          <span class="math"><i>z</i> = <i>i</i> &nbsp; or &nbsp; <i>z</i> = −<i>i</i></span></div>
          <p>The graph of <i>y</i> = <i>x</i>² hasn’t changed. We’ve extended the number system.</p>`;
        break;
      case 4:
        body.innerHTML=`<p><strong>The real number line is full.</strong> Every point stands for a real number, even between the marks.</p>
          <p>Drag the number or tap the arrows. Can its square be negative?</p>
          ${realLine()}
          <details><summary>Revisit the Junior Cycle number sets</summary>
          <img src="external/sets/number-sets-hierarchy.svg" alt="The natural numbers sit inside the integers, the integers inside the rational numbers, and the rationals inside the real numbers.">
          <p>Here ℕ starts at 1. Include zero and you get the whole numbers, sometimes written ℕ₀.</p>
          <a href="sets-first-look.html#sets-number-families" target="_blank" rel="noopener">Open the Sets lesson in a new tab</a></details>
          <p>If we keep every point on the line, which way could we go?</p>`;
        break;
      case 5:
        body.innerHTML=`<p>Keep the real line. Draw a second axis through zero, at right angles. Use the same scale on both.</p>
          <div data-plot>${plane(0,1,true)}</div>
          <div class="note"><strong>This is an Argand diagram.</strong>
          From zero, one unit up gives <i>i</i>. One unit down gives −<i>i</i>. Both square to −1.</div>`;
        break;
      case 6:
        body.innerHTML=`<p>If the square is −4, how far should you go above and below zero? Try −4, then −9.</p>
          ${options('scale',[[1,'z² = −1'],[2,'z² = −4'],[3,'z² = −9']])}${plot}${note}
          <details><summary>What works for any negative number?</summary>
          <p>For <i>k</i> &gt; 0, the solutions of <i>z</i>² = −<i>k</i> are +√<i>k</i> × <i>i</i> and −√<i>k</i> × <i>i</i>. Each square is <i>k</i> × (−1).</p></details>`;
        break;
      case 7:
        body.innerHTML=`<p>For <i>a</i> + <i>bi</i>, go across by <i>a</i> and up or down by <i>b</i>. Tap the grid, drag the point or use the sliders.</p>
          ${plot}${range('a','Real part',-3,3)}${range('b','Imaginary part',-3,3)}${note}
          <div class="row"><button data-do="hint">Hint</button><button data-do="another">Another point</button></div>`;
        $('[data-plot]').dataset.drag='plane';
        break;
    }
    paint();
    if(focus) {
      $('h2').focus({preventScroll:true});
      if(wide()) host.scrollTop=0;
      else if(host.getBoundingClientRect().top<80 || host.getBoundingClientRect().bottom>innerHeight)
        host.scrollIntoView({block:'start'});
    }
  }

  function paint() {
    const {level:c, real, scale:s, a, b, target}=state;
    const plotBox=$('[data-plot]'), result=$('.note');
    let next=['','Introduce i','Check −i','Find room for i','Add the imaginary axis',
      'Try a different square','Plot a point','Try it yourself'][stage];
    if(stage===0) {
      plotBox.innerHTML=squareGraph(c);
      const n=Number.isInteger(Math.sqrt(c)) ? String(Math.sqrt(c)) : '√'+c;
      result.innerHTML=c>0 ?
        `<strong>Two intersections</strong>x² = ${c} gives x = −${n} or x = ${n}.` :
        c===0 ? '<strong>One intersection</strong>The curve just touches the axis at (0, 0). Only 0 squares to 0.' :
        `<strong>No real solution to x² = ${num(c)}</strong>Every real square is at least 0. The curve never enters Quadrant III (Q3) or IV (Q4).`;
      next=c>0?'Lower to 0':c===0?'Try −1':'Solve z² = −1';
    } else if(stage===4) {
      const [n,label,family,square]=reals[real];
      const value=Number.isInteger(n) ? label : label+(n===0.5?' = 0.5':' ≈ '+n.toFixed(4));
      const squareValue=Number.isInteger(n)||n===0.5||n===Math.SQRT2 ? square : square+' ≈ '+(n*n).toFixed(4);
      const handle=$('.real-handle');
      handle.style.left=position(n);
      handle.textContent=label;
      handle.setAttribute('aria-valuenow',real);
      handle.setAttribute('aria-valuetext',value);
      $('[data-step="-1"]').disabled=real===0;
      $('[data-step="1"]').disabled=real===reals.length-1;
      result.innerHTML=`<strong>${value}</strong> <span>${family}</span><div>${squareValue}</div>`;
    } else if(stage===6) {
      plotBox.innerHTML=plane(0,s,true);
      result.innerHTML=`<strong>z = ${imag(s)} or z = ${imag(-s)}</strong>
        <span class="math">(${imag(s)})² = (${imag(-s)})² = ${s===1?'':s*s}i² = −${s*s}</span>`;
    } else if(stage===7) {
      const [x,y]=targets[target];
      const hit=a===x&&b===y;
      $('h2').textContent='Plot '+complex(x,y);
      plotBox.innerHTML=plane(a,b,false);
      result.innerHTML=`<strong>${hit?'You found it. ':''}${complex(a,b)} is at (${num(a)}, ${num(b)}).</strong>`+
        (hit ? `The imaginary part is ${num(b)}. What would change if you reflected this point in the real axis?` :
        (a===x?'The real part is right. Change the imaginary part.':b===y?'The height is right. Move across.':'Can you reach '+complex(x,y)+'?'));
    }
    nextButton.textContent=next+' →';
    root.querySelectorAll('[data-set]').forEach(el=>
      el.setAttribute('aria-pressed',String(state[el.dataset.set]===Number(el.value))));
    root.querySelectorAll('input').forEach(el=>{
      const value=state[el.dataset.range];
      el.value=value;
      el.nextElementSibling.textContent=num(value);
    });
  }

  function wide() { return document.fullscreenElement===host || host.hasAttribute('data-wide'); }
  function wideLabel() {
    $('[data-do="wide"]').textContent=wide()?'Exit full screen':'Full screen';
    if(wide()) host.scrollTop=0;
  }
  document.addEventListener('fullscreenchange', wideLabel);
  async function toggleWide() {
    if(document.fullscreenElement===host) await document.exitFullscreen();
    else if(host.hasAttribute('data-wide')) host.removeAttribute('data-wide');
    else {
      try { await host.requestFullscreen(); }
      catch { host.setAttribute('data-wide',''); }
    }
    wideLabel();
  }
  root.addEventListener('input',e=>{
    if(!e.target.dataset.range)return;
    state[e.target.dataset.range]=Number(e.target.value);
    paint();
  });
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape' && host.hasAttribute('data-wide')) toggleWide();
    if(e.target.type==='range') e.stopPropagation();
    if(e.target.matches('.real-handle')) {
      const steps={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,Home:-reals.length,End:reals.length};
      if(!Object.hasOwn(steps,e.key))return;
      e.preventDefault();
      e.stopPropagation();
      selectReal(state.real+steps[e.key]);
    }
  });
  root.addEventListener('click',async e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const {set,do:action}=button.dataset;
    if(button.dataset.step) return selectReal(state.real+Number(button.dataset.step));
    if(set) {
      state[set]=Number(button.value);
      paint();
      return;
    }
    if(action==='wide') return toggleWide();
    if(action==='reset') {state=initial();show(0);}
    if(action==='back' && stage>0) show(stage-1);
    if(action==='next') {
      if(stage===0&&state.level>=0) {
        state.level=state.level>0?0:-1;
        paint();
      } else if(stage<7) {
        if(stage===0)state.level=-1;
        show(stage+1);
      } else {
        if(wide()) await toggleWide();
        const exit=document.getElementById('complex-exit');
        exit.tabIndex=-1;
        exit.focus({preventScroll:true});
        exit.scrollIntoView({block:'center'});
      }
    }
    if(action==='another') {
      state.target=(state.target+1)%targets.length;
      state.a=state.b=0;
      show(7);
    }
    if(action==='hint') {
      const [x,y]=targets[state.target];
      const horizontal=x===0?'Stay on the vertical axis':`Go ${Math.abs(x)} ${x>0?'right':'left'}`;
      const vertical=y===0?'stay on the real axis':`move ${Math.abs(y)} ${y>0?'up':'down'}`;
      $('.note').textContent=`Start at zero. ${horizontal}, then ${vertical}.`;
    }
  });

  // Preserve the grab offset so pressing the edge of the handle never changes its value.
  let grabOffset=0;
  function moveReal(e,box) {
    const {left,width}=box.querySelector('.real-scale').getBoundingClientRect();
    const value=realMin+(e.clientX-grabOffset-left)*(realMax-realMin)/width;
    let nearest=0;
    while(nearest<reals.length-1 && value>(reals[nearest][0]+reals[nearest+1][0])/2) nearest++;
    selectReal(nearest);
  }
  // Capture on the persistent wrapper, so replacing the SVG does not interrupt a drag.
  function move(e,box) {
    if(box.dataset.drag==='real') return moveReal(e,box);
    const matrix=box.querySelector('svg').getScreenCTM();
    if(!matrix)return;
    const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    if(box.dataset.drag==='level')state.level=clamp(Math.round((y0-y)/dy),-2,4);
    else {
      state.a=clamp(Math.round((x-cx)/unit),-3,3);
      state.b=clamp(Math.round((cy-y)/unit),-3,3);
    }
    paint();
  }
  root.addEventListener('pointerdown',e=>{
    const box=e.target.closest('[data-drag]');
    if(!box||!e.isPrimary||e.button!==0)return;
    box.setPointerCapture(e.pointerId);
    if(box.dataset.drag==='real') {
      const handle=$('.real-handle');
      const rect=handle.getBoundingClientRect();
      grabOffset=e.target===handle ? e.clientX-rect.left-rect.width/2 : 0;
      handle.focus({preventScroll:true});
    }
    move(e,box);
  });
  root.addEventListener('pointermove',e=>{
    const box=$('[data-drag]');
    if(box?.hasPointerCapture(e.pointerId))move(e,box);
  });
  // Only fold the illustrated explanation after the enhancement has loaded successfully.
  show(0,false);
  const reading=document.createElement('details');
  reading.innerHTML='<summary style="cursor:pointer;padding:.7em 0;font-weight:600">Read the explanation or sketch it on paper</summary>';
  css.onload=()=>{
    css.onload=null;
    paper.before(reading);
    reading.append(paper);
    reading.open=location.hash.startsWith('#complex-paper');
    host.hidden=false;
    const objective=host.parentElement.querySelector('.objectives');
    if(objective) objective.before(host);
    window.addEventListener('beforeprint',()=>{reading.dataset.open=String(reading.open);reading.open=true;});
    window.addEventListener('afterprint',()=>{reading.open=reading.dataset.open==='true';});
    window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#complex-paper'))reading.open=true;});
  };
  host.hidden=true;
  paper.before(host);
})();
