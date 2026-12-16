/* Board presenter: launch in a large dialog; the ordinary link remains a fallback. */
(() => {
  const links = [...document.querySelectorAll('a[href*="linear-equations-one-step.html"]')];
  if (!links.length || !window.HTMLDialogElement) return;
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-label", "One-step linear equations board presenter");
  Object.assign(dialog.style, {padding:"0", border:"0", borderRadius:"10px", width:"98vw", maxWidth:"none", height:"96vh", maxHeight:"none", overflow:"hidden", background:"#fff"});
  const style = document.createElement("style");
  style.textContent = 'dialog.wc-equation-presenter::backdrop{background:#172a38bb} .wc-equation-presenter button:focus-visible{outline:3px solid #1976ab;outline-offset:2px}';
  document.head.append(style);
  dialog.className="wc-equation-presenter";
  const bar=document.createElement("div");
  Object.assign(bar.style,{height:"44px",display:"flex",alignItems:"center",justifyContent:"flex-end",gap:"14px",padding:"4px 14px",background:"#f3f6f7",borderBottom:"1px solid #d6e0e5"});
  const close=document.createElement("button");close.textContent="Close ×";close.type="button";Object.assign(close.style,{font:"600 16px system-ui",padding:"6px 12px",cursor:"pointer",background:"#fff",color:"#172a38",border:"1px solid #d6e0e5",borderRadius:"6px"});
  const tab=document.createElement("a");tab.target="_blank";tab.rel="noopener";tab.textContent="Open separately";tab.style.color="#174e68";
  const frame=document.createElement("iframe");frame.title="Interactive one-step equations";frame.allow="fullscreen";frame.setAttribute("allowfullscreen","");Object.assign(frame.style,{width:"100%",height:"calc(100% - 44px)",border:"0",display:"block"});
  bar.append(tab,close);dialog.append(bar,frame);document.body.append(dialog);
  let launch=null;
  links.forEach(link=>link.addEventListener("click",event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
    event.preventDefault();launch=link;const url=new URL("interactives/linear-equations-one-step.html",location.href);frame.src=url.href;tab.href=url.href;
    dialog.showModal();close.focus();
  }));
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>{frame.removeAttribute("src");launch?.focus()});
  window.addEventListener("message",event=>{if(event.source===frame.contentWindow&&event.origin===location.origin&&event.data?.type==="wc-equation-close"&&dialog.open)dialog.close()});
})();