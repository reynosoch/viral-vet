'use strict';
const main = document.querySelector('main');
const pets = [
  {name:'Mora', detail:'Gata · 3 años', family:'Familia Nube', note:'Revisión general de ejemplo', vaccine:'Felina triple', days:5},
  {name:'Toby', detail:'Perro · 4 años', family:'Familia Prado', note:'Visita de seguimiento de ejemplo', vaccine:'Antirrábica', days:9},
  {name:'Luna', detail:'Perra · 2 años', family:'Familia Río', note:'Primera consulta de ejemplo', vaccine:'Múltiple canina', days:14}
];
const reasons = {consulta:'Consulta general', vacuna:'Vacunación', felina:'Medicina felina', seguimiento:'Cirugía y seguimiento'};
const times = ['09:00','11:00','13:00','16:00'];
const statuses = ['Pendiente','Confirmada','Cancelada'];
function day(offset=0) {
  const d = new Date(); d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
const format = date => new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long',year:'numeric'}).format(new Date(date+'T12:00:00'));
const validDate = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date));
function validVisit(v) {
  return v && Number.isInteger(v.pet) && !!pets[v.pet] && Object.hasOwn(reasons,v.reason) && validDate(v.date) && times.includes(v.time) && statuses.includes(v.status);
}
const key = 'viral-vet:sesion:v1';
let state = {visits:[{pet:0,reason:'consulta',date:day(1),time:times[0],status:'Pendiente'}], reminders:[], due:pets.map(p=>day(p.days))};
try {
  const s = JSON.parse(sessionStorage.getItem(key));
  if(s && Array.isArray(s.visits) && s.visits.every(validVisit) && Array.isArray(s.reminders) && s.reminders.every(i=>Number.isInteger(i)&&pets[i]) && Array.isArray(s.due) && s.due.length===pets.length && s.due.every(validDate)) state=s;
} catch { /* In restricted browsers the demo works in memory. */ }
function save(){try{sessionStorage.setItem(key,JSON.stringify(state));}catch{/* Keep the active session usable. */}}
const sections = {recepcion:'Solicitudes', pacientes:'Pacientes', vacunas:'Vacunación'};
function layout(title,body,section){
  const nav = section ? '<nav class="tabs" aria-label="Panel de recepción">'+Object.entries(sections).map(([id,label])=>'<a href="#'+id+'" '+(id===section?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>' : '';
  main.innerHTML='<section class="workspace"><a class="back" href="#inicio">← Inicio</a><p class="eyebrow"><i></i>'+(section?'ALPHA · RECEPCIÓN DE EJEMPLO':'ALPHA · CITAS DE EJEMPLO')+'</p><h1>'+title+'</h1>'+nav+body+'</section>';
}
function options(items,current){return items.map(([value,label])=>'<option value="'+value+'" '+(current===value?'selected':'')+'>'+label+'</option>').join('');}
function appointment(reason){
  layout('Solicitar una cita','<p>Selecciona un servicio y un horario de demostración. Recepción conserva el control de la confirmación. No se solicitarán datos reales.</p><form class="panel"><div class="grid"><label>Paciente<select name="pet">'+options(pets.map((p,i)=>[i,p.name+' · '+p.family]))+'</select></label><label>Servicio<select name="reason">'+options(Object.entries(reasons),reason)+'</select></label><label>Fecha<input required type="date" name="date" min="'+day()+'" max="'+day(90)+'" value="'+day(1)+'"></label><label>Hora<select name="time">'+options(times.map(t=>[t,t]),times[1])+'</select></label></div><p role="alert"></p><button>Crear solicitud de ejemplo</button></form>');
  main.querySelector('form').onsubmit = event=>{
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(event.currentTarget));
    const visit={...fields,pet:Number(fields.pet),status:'Pendiente'};
    if(!validVisit(visit)||visit.date<day()||visit.date>day(90))return;
    if(state.visits.some(v=>v.date===visit.date && v.time===visit.time && v.status!=='Cancelada')){
      main.querySelector('[role=alert]').textContent='Ese horario ya está ocupado. Elige otra fecha u hora.'; return;
    }
    state.visits.push(visit);save();location.hash='solicitud/'+(state.visits.length-1);
  };
}
function visitSummary(v){return reasons[v.reason]+' · '+format(v.date)+' · '+v.time;}
function reception(){
  const rows=state.visits.map((v,i)=>'<article class="panel row"><div><span class="pill">'+v.status+'</span><h3>'+pets[v.pet].name+'</h3><p>'+visitSummary(v)+'</p></div><div class="actions">'+(v.status==='Pendiente'?'<button data-confirm="'+i+'">Confirmar</button>':'')+(v.status!=='Cancelada'?'<button data-cancel="'+i+'">Cancelar cita</button>':'')+'</div></article>').reverse().join('');
  layout('Panel de recepción','<p>Agenda de Alpha · Solicitudes de ejemplo para revisar y confirmar desde recepción.</p><div class="metrics" aria-live="polite">'+[['Pendientes',state.visits.filter(v=>v.status==='Pendiente').length],['Confirmadas',state.visits.filter(v=>v.status==='Confirmada').length],['Vacunas próximas',pets.length-state.reminders.length]].map(([label,n])=>'<div class="metric"><strong>'+n+'</strong><span>'+label+'</span></div>').join('')+'</div><a class="sub" href="#cita">Nueva solicitud ↗</a>'+rows,'recepcion');
}
function patients(id){
  const index=pets[id] && /^\d+$/.test(id)?Number(id):0, p=pets[index];
  const history=state.visits.filter(v=>v.pet===index).map(v=>'<p class="record">'+visitSummary(v)+' · '+v.status+'</p>').join('');
  layout('Expedientes de pacientes','<label>Seleccionar paciente<select id="patient">'+options(pets.map((p,i)=>[i,p.name]),index)+'</select></label><article class="panel"><h2>'+p.name+'</h2><p>'+p.detail+' · '+p.family+'</p><h3>Historial</h3><p>'+p.note+'</p>'+history+'<h3>Próxima vacuna de ejemplo</h3><p>'+p.vaccine+' · '+format(state.due[index])+'</p><a class="sub" href="#vacunas">Ver calendario ↗</a></article>','pacientes');
  document.querySelector('#patient').onchange=e=>{location.hash='pacientes/'+e.target.value;};
}
function vaccines(){
  const rows=pets.map((p,i)=>'<article class="panel"><div class="row"><div><span class="pill">'+format(state.due[i])+'</span><h3>'+p.name+' · '+p.vaccine+'</h3><p>'+p.family+'</p></div></div>'+(state.reminders.includes(i)?'<p class="status">Simulación completada · Sin envío real</p>':'<details><summary>Vista previa de WhatsApp</summary><div class="wa-preview"><div class="wa-head"><img src="alpha-avatar.webp" alt=""> Alpha Clínica Veterinaria · Simulación</div><div class="wa-bubble"><p>Hola, '+p.family+'. Les saludamos de Alpha Clínica Veterinaria. Les recordamos que la próxima vacuna de '+p.name+' ('+p.vaccine+') está prevista para el '+format(state.due[i])+'. Pueden solicitar una cita con recepción. Gracias por confiar en nosotros.</p><small>Ejemplo · No enviado</small></div></div><button data-remind="'+i+'">Simular recordatorio</button></details>')+'</article>').join('');
  layout('Calendario de vacunación','<p>Fechas y vacunas ficticias para probar el seguimiento. La vista previa simula un recordatorio de WhatsApp.</p>'+rows,'vacunas');
}
main.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-remind')){state.reminders.push(Number(b.dataset.remind));save();vaccines();return;}
  const confirm=b.hasAttribute('data-confirm');
  if(confirm||b.hasAttribute('data-cancel')){
    state.visits[Number(confirm?b.dataset.confirm:b.dataset.cancel)].status=confirm?'Confirmada':'Cancelada';
    save();reception();
  }
});
function render(){
  const [route,id]=location.hash.slice(1).split('/');
  if(route==='cita')appointment(id);
  else if(route==='recepcion')reception();
  else if(route==='pacientes')patients(id);
  else if(route==='vacunas')vaccines();
  else if(route==='solicitud' && /^\d+$/.test(id) && state.visits[id]){
    const v=state.visits[id];
    layout('Solicitud registrada','<div class="panel"><h2>'+pets[v.pet].name+'</h2><p>'+visitSummary(v)+'</p><p>Estado en recepción · '+v.status+'</p><a class="btn" href="#recepcion">Ir a recepción ↗</a></div>');
  } else main.replaceChildren(document.querySelector('#home').content.cloneNode(true));
  main.focus({preventScroll:true});
  if(['servicios','clinica','ubicacion'].includes(route))document.getElementById(route)?.scrollIntoView();else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);render();
