// OS layer: animations and small behaviours that make the workstation feel alive.
// Loaded after js/extras.js and before js/app.js; app.js helpers are only used when called.

const calmMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

// Type text into an element a few characters at a time (AEGIS-9 answers)
function typeOut(el,text){
 if(!el)return;clearInterval(el._typer);
 if(calmMotion()){el.textContent=text;return}
 let i=0;el.textContent='';el.classList.add('typing');
 el._typer=setInterval(()=>{i=Math.min(text.length,i+4);el.textContent=text.slice(0,i);el.scrollTop=el.scrollHeight;if(i>=text.length){clearInterval(el._typer);el.classList.remove('typing')}},16);
}

// Desktop entrance after unlocking
document.addEventListener('click',e=>{
 if(!e.target.closest('#unlockScreen,[data-key]'))return;
 setTimeout(()=>{if($('#lockscreen').style.display!=='none')return;document.body.classList.remove('entering');void document.body.offsetWidth;document.body.classList.add('entering');setTimeout(()=>document.body.classList.remove('entering'),1400)},200);
});
