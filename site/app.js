'use strict';
const main = document.querySelector('main');
const pets = [
  {name:'Mora', detail:'Gata · 3 años', family:'Familia Nube', note:'Revisión general de ejemplo', vaccine:'Felina triple', days:5},
  {name:'Toby', detail:'Perro · 4 años', family:'Familia Prado', note:'Visita de seguimiento de ejemplo', vaccine:'Antirrábica', days:9},
  {name:'Luna', detail:'Perra · 2 años', family:'Familia Río', note:'Primera consulta de ejemplo', vaccine:'Múltiple canina', days:14}
];
const reasons = {consulta:'Consulta general', vacuna:'Vacunación', felina:'Medicina felina', seguimiento:'Cirugía y seguimiento'};
const times = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','15:00','15:30','16:00','16:30','17:00'];
const statuses = ['Pendiente','Confirmada','En consulta','Completada','No asistió','Cancelada'];
function day(offset=0) {
  const d = new Date(); d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
const format = date => new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long',year:'numeric'}).format(new Date(date+'T12:00:00'));
function dateKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const validDate = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && dateKey(new Date(date+'T12:00:00'))===date;
function shiftDate(date,offset){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+offset);return dateKey(d)}
function weekStart(date){const d=new Date(date+'T12:00:00');return shiftDate(date,-((d.getDay()+6)%7))}
function monthStart(date){return date.slice(0,7)+'-01'}
function shiftMonth(date,n){const d=new Date(monthStart(date)+'T12:00:00');d.setMonth(d.getMonth()+n);return dateKey(d)}
function monthDays(date){const first=weekStart(monthStart(date));return Array.from({length:42},(_,i)=>shiftDate(first,i))}
const activeVisit=v=>!['Cancelada','No asistió'].includes(v.status);
const terminalVisit=v=>['Completada','Cancelada','No asistió'].includes(v.status);
const slotOccupied=(visits,visit,except=-1)=>visits.some((v,i)=>i!==except&&v.date===visit.date&&v.time===visit.time&&activeVisit(v));
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const normalized=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const statusClass=s=>({'Pendiente':'pending','Confirmada':'confirmed','En consulta':'inprogress','Completada':'completed','No asistió':'missed','Cancelada':'cancelled'}[s]||'pending');
function transitions(v){return ({'Pendiente':['Confirmada','Cancelada'],'Confirmada':['En consulta','No asistió','Cancelada'],'En consulta':['Completada'],'Completada':[],'No asistió':[],'Cancelada':[]})[v.status]||[]}
function validVisit(v) {
  return v && Number.isInteger(v.pet) && !!pets[v.pet] && Object.hasOwn(reasons,v.reason) && validDate(v.date) && times.includes(v.time) && statuses.includes(v.status);
}
const key = 'viral-vet:sesion:v1';
let state = {visits:[
  {pet:0,reason:'felina',date:day(),time:'09:00',status:'Confirmada'},
  {pet:1,reason:'vacuna',date:day(),time:'11:00',status:'Pendiente'},
  {pet:2,reason:'consulta',date:day(),time:'16:00',status:'Confirmada'},
  {pet:0,reason:'consulta',date:day(1),time:'10:30',status:'Pendiente'},
  {pet:1,reason:'seguimiento',date:day(3),time:'13:00',status:'Confirmada'},
  {pet:2,reason:'vacuna',date:day(5),time:'11:30',status:'Pendiente'},
  {pet:0,reason:'consulta',date:day(-2),time:'09:30',status:'Completada'}
], reminders:[], due:pets.map(p=>day(p.days))};
try {
  const s = JSON.parse(sessionStorage.getItem(key));
  if(s && Array.isArray(s.visits) && s.visits.every(validVisit) && Array.isArray(s.reminders) && s.reminders.every(i=>Number.isInteger(i)&&pets[i]) && Array.isArray(s.due) && s.due.length===pets.length && s.due.every(validDate)) state=s;
} catch { /* In restricted browsers the demo works in memory. */ }
function save(){try{sessionStorage.setItem(key,JSON.stringify(state));}catch{/* Keep the active session usable. */}}
const sections = {recepcion:'Agenda y recepción', pacientes:'Pacientes', vacunas:'Vacunación', recordatorios:'Recordatorios'};
function layout(title,body,section){
  const nav = section ? '<nav class="tabs" aria-label="Panel de recepción">'+Object.entries(sections).map(([id,label])=>'<a href="#'+id+'" '+(id===section?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>' : '';
  main.innerHTML='<section class="workspace"><a class="back" href="#inicio">← Inicio</a><p class="eyebrow"><i></i>'+(section?'ALPHA · RECEPCIÓN DE EJEMPLO':'ALPHA · CITAS DE EJEMPLO')+'</p><h1>'+title+'</h1>'+nav+body+'</section>';
}
function options(items,current){return items.map(([value,label])=>'<option value="'+value+'" '+(current===value?'selected':'')+'>'+label+'</option>').join('');}
let agenda={selected:day(), view:'month', filter:'all', service:'all', search:''};
let agendaNotice='';
function appointment(reason,requestedDate,editIndex=-1){
  const existing=editIndex>=0?state.visits[editIndex]:null;
  if(editIndex>=0&&(!existing||terminalVisit(existing)||existing.status==='En consulta')){location.hash='recepcion';return}
  const initialDate=existing?.date||(validDate(requestedDate)&&requestedDate>=day()&&requestedDate<=day(90)?requestedDate:day(1));
  const dateMin=initialDate<day()?initialDate:day();
  const dateMax=initialDate>day(90)?initialDate:day(90);
  layout(existing?'Reprogramar cita':'Solicitar una cita','<p>'+ (existing?'Actualiza el horario de esta solicitud. Los cambios son únicamente de demostración.':'Selecciona un servicio y un horario de demostración. Recepción conserva el control de la confirmación. No se solicitarán datos reales.')+'</p><form class="panel"><div class="grid"><label>Paciente<select name="pet">'+options(pets.map((p,i)=>[i,p.name+' · '+p.family]),existing?.pet)+'</select></label><label>Servicio<select name="reason">'+options(Object.entries(reasons),existing?.reason||reason)+'</select></label><label>Fecha<input required type="date" name="date" min="'+dateMin+'" max="'+dateMax+'" value="'+initialDate+'"></label><label>Hora<select name="time"></select></label></div><p class="availability" aria-live="polite"></p><p role="alert"></p><div class="actions"><button type="submit">'+(existing?'Guardar nueva fecha y hora':'Crear solicitud de ejemplo')+'</button><a class="sub" href="#recepcion">Volver a recepción</a></div></form>',existing?'recepcion':undefined);
  const form=main.querySelector('form'), date=form.elements.date, time=form.elements.time, availability=form.querySelector('.availability');
  function updateTimes(preferred){
    const free=times.filter(t=>!slotOccupied(state.visits,{date:date.value,time:t},editIndex));
    time.innerHTML=options(free.map(t=>[t,t]),preferred);
    if(!free.length)time.innerHTML='<option value="">Sin horarios disponibles</option>';
    form.querySelector('button[type=submit]').disabled=!free.length;
    availability.textContent=free.length+' horarios disponibles de '+times.length+' · Agenda ficticia';
  }
  updateTimes(existing?.time||'11:00');
  date.onchange=()=>updateTimes(time.value);
  form.onsubmit=event=>{
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(form));
    const visit={...fields,pet:Number(fields.pet),status:existing?'Pendiente':'Pendiente'};
    if(!validVisit(visit)||visit.date<dateMin||visit.date>dateMax){form.querySelector('[role=alert]').textContent='Revisa la fecha y el horario.';return}
    if(slotOccupied(state.visits,visit,editIndex)){form.querySelector('[role=alert]').textContent='Ese horario ya está ocupado. Elige otra fecha u hora.';return}
    if(existing){state.visits[editIndex]=visit;agenda.selected=visit.date;agenda.filter='all';agenda.service='all';agenda.search='';agendaNotice='Cita reprogramada. Queda pendiente de nueva confirmación.';save();location.hash='recepcion';return}
    state.visits.push(visit);save();agenda.selected=visit.date;agenda.filter='all';agenda.service='all';agenda.search='';location.hash='solicitud/'+(state.visits.length-1);
  };
}
function visitSummary(v){return reasons[v.reason]+' · '+format(v.date)+' · '+v.time;}
function matchesAgenda(v){
  return (agenda.filter==='all'||v.status===agenda.filter)&&(agenda.service==='all'||v.reason===agenda.service)&&(!agenda.search||normalized(pets[v.pet].name+' '+pets[v.pet].family+' '+reasons[v.reason]).includes(normalized(agenda.search.trim())));
}
function orderedVisits(date=null){
  return state.visits.map((v,i)=>({v,i})).filter(({v})=>(!date||v.date===date)&&matchesAgenda(v)).sort((a,b)=>(a.v.date+a.v.time).localeCompare(b.v.date+b.v.time));
}
const weekdayShort=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const monthLabel=date=>new Intl.DateTimeFormat('es-MX',{month:'long',year:'numeric'}).format(new Date(date+'T12:00:00'));
const dayLabel=date=>new Intl.DateTimeFormat('es-MX',{weekday:'long',day:'numeric',month:'long'}).format(new Date(date+'T12:00:00'));
function calendarCell(date,week=false){
  const items=orderedVisits(date),selected=date===agenda.selected,today=date===day(),outside=!week&&date.slice(0,7)!==agenda.selected.slice(0,7);
  const title=dayLabel(date)+' · '+items.length+' citas';
  return '<button type="button" class="cal-day'+(selected?' selected':'')+(today?' today':'')+(outside?' outside':'')+'" data-day="'+date+'" aria-label="'+escapeHtml(title)+'" aria-pressed="'+selected+'"><span class="cal-date">'+Number(date.slice(-2))+(today?'<small>Hoy</small>':'')+'</span><span class="cal-events">'+items.slice(0,week?7:3).map(({v})=>'<span class="cal-event '+statusClass(v.status)+'"><b>'+v.time+'</b> '+escapeHtml(pets[v.pet].name)+'</span>').join('')+(items.length>(week?7:3)?'<small class="more">+'+(items.length-(week?7:3))+' más</small>':'')+'</span><span class="cal-count">'+(items.length?items.length+' cita'+(items.length===1?'':'s'):'')+'</span></button>';
}
function visitCard(v,i){
  const actionLabels={'Confirmada':'Confirmar','En consulta':'Iniciar consulta','Completada':'Completar','No asistió':'No asistió','Cancelada':'Cancelar'};
  const available=transitions(v);
  return '<article class="visit-card"><div class="visit-time"><strong>'+v.time+'</strong><span>'+escapeHtml(format(v.date))+'</span></div><div class="visit-info"><span class="pill state '+statusClass(v.status)+'">'+v.status+'</span><h3>'+escapeHtml(pets[v.pet].name)+'</h3><p>'+escapeHtml(reasons[v.reason])+' · '+escapeHtml(pets[v.pet].family)+'</p><a class="sub" href="#pacientes/'+v.pet+'">Ver expediente ↗</a></div><div class="visit-actions">'+available.map(s=>'<button type="button" class="'+(['Cancelada','No asistió'].includes(s)?'secondary':'')+'" data-transition="'+escapeHtml(s)+'" data-visit="'+i+'">'+actionLabels[s]+'</button>').join('')+(!terminalVisit(v)&&v.status!=='En consulta'?'<a class="btn secondary" href="#editar/'+i+'">Reprogramar</a>':'')+(v.status==='Confirmada'?'<button type="button" class="secondary" data-confirm-preview="'+i+'">Ver confirmación</button>':'')+'</div></article>';
}
function metric(label,n){return '<div class="metric"><strong>'+n+'</strong><span>'+label+'</span></div>'}
function reception(){
  const isWeek=agenda.view==='week';
  const visibleDates=isWeek?Array.from({length:7},(_,i)=>shiftDate(weekStart(agenda.selected),i)):monthDays(agenda.selected);
  const title=isWeek?format(visibleDates[0])+' – '+format(visibleDates[6]):monthLabel(agenda.selected);
  const rows=orderedVisits(agenda.view==='list'?null:agenda.selected);
  const calendar=agenda.view==='list'?'':'<section class="calendar panel" aria-label="Calendario de citas"><div class="calendar-toolbar"><div><p class="eyebrow">AGENDA ALPHA</p><h2>'+escapeHtml(title)+'</h2></div><div class="cal-nav"><button type="button" class="secondary" data-calendar="prev" aria-label="Periodo anterior">‹</button><button type="button" class="secondary" data-calendar="today">Hoy</button><button type="button" class="secondary" data-calendar="next" aria-label="Periodo siguiente">›</button></div></div><div class="calendar-grid '+(isWeek?'week':'month')+'">'+weekdayShort.map(d=>'<div class="weekday">'+d+'</div>').join('')+visibleDates.map(d=>calendarCell(d,isWeek)).join('')+'</div><div class="cal-legend">'+statuses.map(s=>'<span><i class="'+statusClass(s)+'"></i>'+s+'</span>').join('')+'</div></section>';
  const filter='<form class="agenda-filter panel"><label>Buscar paciente o familia<input name="search" placeholder="Ej. Mora, familia Nube" value="'+escapeHtml(agenda.search)+'"></label><label>Estado<select name="filter">'+options([['all','Todos'],...statuses.map(s=>[s,s])],agenda.filter)+'</select></label><label>Servicio<select name="service">'+options([['all','Todos'],...Object.entries(reasons)],agenda.service)+'</select></label><div class="filter-actions"><button type="submit">Filtrar</button><button type="button" class="secondary" data-calendar="reset">Limpiar</button></div></form>';
  layout('Agenda y recepción','<div class="agenda-intro"><p>Organiza las solicitudes, controla la disponibilidad y acompaña cada consulta de Alpha.</p><a class="btn" href="#cita/consulta/'+(agenda.selected<day()?day():agenda.selected)+'">+ Nueva cita</a></div><div class="metrics agenda-metrics" aria-live="polite">'+[['Citas de hoy',state.visits.filter(v=>v.date===day()&&activeVisit(v)).length],['Pendientes',state.visits.filter(v=>v.status==='Pendiente').length],['En consulta',state.visits.filter(v=>v.status==='En consulta').length],['Completadas',state.visits.filter(v=>v.status==='Completada').length],['Vacunas próximas',pets.length-state.reminders.length]].map(([l,n])=>metric(l,n)).join('')+'</div>'+(agendaNotice?'<p class="status" role="status">'+escapeHtml(agendaNotice)+'</p>':'')+'<div class="agenda-views" role="group" aria-label="Vista del calendario">'+[['month','Mes'],['week','Semana'],['list','Todas las citas']].map(([v,l])=>'<button type="button" class="secondary'+(agenda.view===v?' active':'')+'" data-view="'+v+'" aria-pressed="'+(agenda.view===v)+'">'+l+'</button>').join('')+'</div>'+filter+calendar+'<section class="day-agenda"><div class="row day-head"><div><p class="eyebrow">DETALLE DE CITAS</p><h2>'+escapeHtml(agenda.view==='list'?'Todas las citas':dayLabel(agenda.selected))+'</h2></div><span class="pill">'+rows.length+' cita'+(rows.length===1?'':'s')+'</span></div><div class="visits">'+(rows.length?rows.map(({v,i})=>visitCard(v,i)).join(''):'<div class="empty-agenda">No hay citas que coincidan con esta selección.<br><a class="sub" href="#cita/consulta/'+(agenda.selected<day()?day():agenda.selected)+'">Registrar una cita de ejemplo ↗</a></div>')+'</div></section><dialog id="confirm-dialog" class="panel confirm-dialog"><div class="row"><h2>Confirmación de cita</h2><button type="button" class="secondary" data-close-dialog aria-label="Cerrar">×</button></div><div class="wa-preview"><div class="wa-head"><img src="alpha-avatar.webp" alt="">Alpha Clínica Veterinaria · Simulación</div><div class="wa-bubble"><p id="confirm-text"></p><small>Vista previa · No enviado</small></div></div><button type="button" data-close-dialog>Listo</button></dialog>','recepcion');
  main.querySelector('.agenda-filter').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget);agenda.search=String(f.get('search')||'').slice(0,100);agenda.filter=String(f.get('filter'));agenda.service=String(f.get('service'));reception()};
}
function reminders(){
  const rows=state.visits.filter(v=>v.status==='Confirmada'&&v.date>=day()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const confirmed=rows.map(v=>'<article class="panel"><span class="pill confirmed">Cita confirmada</span><h3>'+escapeHtml(pets[v.pet].name)+'</h3><p>'+escapeHtml(visitSummary(v))+'</p><div class="wa-preview"><div class="wa-head"><img src="alpha-avatar.webp" alt="">Alpha Clínica Veterinaria · Simulación</div><div class="wa-bubble"><p>Hola, '+escapeHtml(pets[v.pet].family)+'. Le recordamos la cita de '+escapeHtml(pets[v.pet].name)+' el '+format(v.date)+' a las '+v.time+'. Gracias por confiar en Alpha.</p><small>Ejemplo · No enviado</small></div></div></article>').join('');
  layout('Centro de recordatorios','<p>Revisa las confirmaciones de próximas citas y el seguimiento preventivo. No se envían mensajes reales.</p><div class="metrics">'+metric('Próximas citas confirmadas',rows.length)+metric('Vacunas por revisar',pets.length-state.reminders.length)+metric('Recordatorios simulados',state.reminders.length)+'</div><div class="row"><h2>Recordatorios de citas</h2><a class="btn secondary" href="#vacunas">Recordatorios de vacunas ↗</a></div>'+(confirmed||'<p class="empty-agenda">No hay citas confirmadas próximas.</p>'),'recordatorios');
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
  const b=event.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-remind')){const i=Number(b.dataset.remind);if(pets[i]&&!state.reminders.includes(i)){state.reminders.push(i);save();vaccines()}return}
  if(b.hasAttribute('data-view')){agenda.view=b.dataset.view;agendaNotice='';reception();return}
  if(b.hasAttribute('data-day')&&validDate(b.dataset.day)){agenda.selected=b.dataset.day;agendaNotice='';reception();main.querySelector('.day-head')?.scrollIntoView({block:'nearest'});return}
  if(b.hasAttribute('data-calendar')){
    const action=b.dataset.calendar;agendaNotice='';
    if(action==='reset'){agenda.search='';agenda.filter='all';agenda.service='all'}
    else if(action==='today')agenda.selected=day();
    else if(action==='prev'||action==='next'){const delta=action==='prev'?-1:1;agenda.selected=agenda.view==='week'?shiftDate(agenda.selected,7*delta):shiftMonth(agenda.selected,delta)}
    reception();return;
  }
  if(b.hasAttribute('data-transition')){
    const i=Number(b.dataset.visit),v=state.visits[i],next=b.dataset.transition;
    if(!v||!transitions(v).includes(next))return;
    if(next==='Cancelada'&&!window.confirm('¿Cancelar esta cita de ejemplo?'))return;
    v.status=next;save();agendaNotice='Cita de '+pets[v.pet].name+' actualizada: '+next+'.';reception();return;
  }
  if(b.hasAttribute('data-confirm-preview')){
    const v=state.visits[Number(b.dataset.confirmPreview)];if(!v||v.status!=='Confirmada')return;
    const dialog=main.querySelector('#confirm-dialog');dialog.querySelector('#confirm-text').textContent='Hola, '+pets[v.pet].family+'. Confirmamos la cita de '+pets[v.pet].name+' para el '+format(v.date)+' a las '+v.time+'. Gracias por confiar en Alpha Clínica Veterinaria.';
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');return;
  }
  if(b.hasAttribute('data-close-dialog')){const dialog=main.querySelector('#confirm-dialog');if(typeof dialog?.close==='function')dialog.close();else dialog?.removeAttribute('open')}
});
function render(){
  const [route,id,date]=location.hash.slice(1).split('/');
  if(route==='cita')appointment(id,date);
  else if(route==='editar'&&/^\d+$/.test(id))appointment(null,null,Number(id));
  else if(route==='recepcion')reception();
  else if(route==='pacientes')patients(id);
  else if(route==='vacunas')vaccines();
  else if(route==='recordatorios')reminders();
  else if(route==='solicitud' && /^\d+$/.test(id) && state.visits[id]){
    const v=state.visits[id];
    layout('Solicitud registrada','<div class="panel"><h2>'+pets[v.pet].name+'</h2><p>'+visitSummary(v)+'</p><p>Estado en recepción · '+v.status+'</p><a class="btn" href="#recepcion">Ir a recepción ↗</a></div>');
  } else main.replaceChildren(document.querySelector('#home').content.cloneNode(true));
  main.focus({preventScroll:true});
  if(['servicios','clinica','ubicacion'].includes(route))document.getElementById(route)?.scrollIntoView();else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);render();
