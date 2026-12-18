// Progresso guardado só no navegador de quem estuda (sem conta, sem servidor).
const K='aordem-curso-v1';
const LG=document.body.dataset.lang||'pt',RZ=document.body.dataset.raiz||'';
const TX={
 pt:{de:' de ',aulas:' aulas',feita:'Aula concluída ✓',concluir:'Concluir e avançar',continuar:'Continuar de onde parei',certo:'Você acertou.',errado:'Não foi desta vez.',acertos:' de {t} acertos',ok:'Módulo concluído',rever:'Reveja antes de seguir',okp:'O Módulo {m} está concluído. O certificado sai no fim do curso, com os cinco módulos. As explicações de cada pergunta estão acima.',reverp:'São necessários {n} acertos. Leia as explicações acima, volte à aula e refaça quando quiser.',feito:'✓ Concluído',falta:'Falta concluir',nome:'Seu nome',meses:['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],data:(d,m,a)=>d+' de '+m+' de '+a},
 en:{de:' of ',aulas:' lessons',feita:'Lesson complete ✓',concluir:'Mark complete and continue',continuar:'Pick up where I left off',certo:'Correct.',errado:'Not this time.',acertos:' of {t} correct',ok:'Module complete',rever:'Review before moving on',okp:'Module {m} is complete. The certificate is issued at the end of the course, once all five modules are done. The explanation for each question is above.',reverp:'You need {n} correct answers. Read the explanations above, go back to the lesson, and retake it whenever you like.',feito:'✓ Complete',falta:'Not yet complete',nome:'Your name',meses:['January','February','March','April','May','June','July','August','September','October','November','December'],data:(d,m,a)=>m+' '+d+', '+a},
 es:{de:' de ',aulas:' lecciones',feita:'Lección completada ✓',concluir:'Completar y avanzar',continuar:'Continuar donde lo dejé',certo:'¡Correcto!',errado:'Esta vez no.',acertos:' de {t} aciertos',ok:'Módulo completado',rever:'Repase antes de seguir',okp:'El Módulo {m} está completado. El certificado se emite al final del curso, con los cinco módulos. Las explicaciones de cada pregunta están arriba.',reverp:'Se necesitan {n} aciertos. Lea las explicaciones de arriba, vuelva a la lección y repita cuando quiera.',feito:'✓ Completado',falta:'Falta completar',nome:'Su nombre',meses:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],data:(d,m,a)=>d+' de '+m+' de '+a}}[LG];
const UK=LG==='pt'?'ultima':'ultima_'+LG;
const ler=()=>{try{return JSON.parse(localStorage.getItem(K))||{feitas:[]}}catch(e){return{feitas:[]}}};
const gravar=s=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
function pintar(){
  const s=ler(),total=+document.body.dataset.total||0;
  document.querySelectorAll('[data-aula]').forEach(li=>li.classList.toggle('feita',s.feitas.includes(li.dataset.aula)));
  document.querySelectorAll('[data-prog]').forEach(el=>{
    const ids=el.dataset.prog?el.dataset.prog.split(','):null;
    const n=ids?s.feitas.filter(x=>ids.includes(x)).length:s.feitas.length, t=ids?ids.length:total;
    const b=el.querySelector('.barra i'); if(b) b.style.width=(t?100*n/t:0)+'%';
    const c=el.querySelector('[data-cont]'); if(c) c.textContent=n+TX.de+t+TX.aulas;
  });
  document.querySelectorAll('[data-quiz]').forEach(li=>li.classList.toggle('feita',!!(s.quiz&&s.quiz[li.dataset.quiz]&&s.quiz[li.dataset.quiz].ok)));
  const bt=document.querySelector('[data-concluir]');
  if(bt){const f=s.feitas.includes(bt.dataset.concluir);bt.classList.toggle('feito',f);bt.textContent=f?TX.feita:TX.concluir;}
  const ct=document.querySelector('[data-continuar]');
  if(ct&&s[UK]){ct.textContent=TX.continuar;ct.href=RZ+s[UK];}
}
document.addEventListener('click',e=>{
  const bt=e.target.closest('[data-concluir]');
  if(bt){const s=ler(),id=bt.dataset.concluir;
    if(s.feitas.includes(id)) s.feitas=s.feitas.filter(x=>x!==id); else s.feitas.push(id);
    gravar(s);pintar();return;}
  const v=e.target.closest('[data-yt]');
  if(v){const f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+v.dataset.yt+'?autoplay=1&rel=0'+(v.dataset.cc?'&cc_load_policy=1&cc_lang_pref='+v.dataset.cc+'&hl='+v.dataset.cc:'');
    f.title=v.dataset.titulo;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
    v.replaceWith(f);}
});
if(document.body.dataset.pagina){const s=ler();s[UK]=document.body.dataset.pagina;gravar(s);}
pintar();

// Quiz do módulo: confere na página, guarda só o resultado no navegador.
const fq=document.getElementById('quiz');
if(fq){
  const qs=[...fq.querySelectorAll('.q')],min=+fq.dataset.min;
  fq.addEventListener('submit',ev=>{ev.preventDefault();
    if(qs.some(q=>!q.querySelector('input:checked'))){document.getElementById('falta').hidden=false;return;}
    document.getElementById('falta').hidden=true;let n=0;
    qs.forEach(q=>{const m=q.querySelector('input:checked'),c=q.querySelector('input[data-c]');
      q.classList.add('conferido');q.querySelectorAll('input').forEach(i=>i.disabled=true);
      c.closest('.op').classList.add('certa');const ok=m===c;if(ok)n++;else m.closest('.op').classList.add('errada');
      const x=q.querySelector('.exp');x.hidden=false;x.querySelector('b').textContent=ok?TX.certo:TX.errado;});
    const ok=n>=min,s=ler();s.quiz=s.quiz||{};
    if(ok||!(s.quiz[fq.dataset.id]&&s.quiz[fq.dataset.id].ok)) s.quiz[fq.dataset.id]={acertos:n,de:qs.length,ok:ok,quando:new Date().toISOString().slice(0,10)};
    gravar(s);
    document.getElementById('res-n').textContent=n;document.getElementById('res-rot').textContent=n+TX.acertos.replace('{t}',qs.length);
    document.getElementById('res-t').textContent=ok?TX.ok:TX.rever;
    document.getElementById('res-p').textContent=ok?TX.okp.replace('{m}',fq.dataset.id.slice(1)):TX.reverp.replace('{n}',min);
    document.getElementById('res-cert').hidden=!ok;document.getElementById('conferir').hidden=true;
    const r=document.getElementById('res');fq.prepend(r);r.hidden=false;r.focus({preventScroll:true});r.scrollIntoView({block:'start'});pintar();});
  document.getElementById('res-refazer').addEventListener('click',()=>location.reload());
}
// Certificado do curso: liberado com os cinco módulos concluídos; o nome fica só neste navegador.
const folha=document.getElementById('folha');
if(folha){
  const s=ler(),q=s.quiz||{},mods=['m1','m2','m3','m4','m5'],feitos=mods.filter(m=>q[m]&&q[m].ok);
  const modelo=new URLSearchParams(location.search).has('modelo');
  document.querySelectorAll('.cmods li').forEach(li=>{li.querySelector('.st').textContent=(q[li.dataset.quiz]&&q[li.dataset.quiz].ok)?TX.feito:TX.falta;});
  if(feitos.length===mods.length||modelo){
    document.getElementById('fnome').hidden=false;folha.hidden=false;
    const dt=modelo?new Date().toISOString().slice(0,10):feitos.map(m=>q[m].quando).sort().pop(),[a,m,d]=dt.split('-');
    document.getElementById('cdata').textContent=TX.data(+d,TX.meses[m-1],a);
    const inp=document.getElementById('nome'),out=document.getElementById('cnome');
    const poe=()=>{out.textContent=inp.value.trim()||TX.nome};
    inp.value=s.nome||'';poe();
    inp.addEventListener('input',()=>{poe();const t=ler();t.nome=inp.value.trim();gravar(t);});
    document.getElementById('imprimir').addEventListener('click',()=>{if(!inp.value.trim()){inp.focus();return;}window.print();});
  } else document.getElementById('bloqueado').hidden=false;
}
