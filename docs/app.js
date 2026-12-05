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
// Bandeja ficticia, estable durante la sesión. No usa la red ni una cuenta real de WhatsApp.
const syncAnchor=validDate(state.syncAnchor)?state.syncAnchor:day();
state.syncAnchor=syncAnchor;
function waDemoRequests(anchor){
  return [
    {id:'wa-demo-01',pet:0,reason:'vacuna',date:shiftDate(anchor,1),time:'12:30'},
    {id:'wa-demo-02',pet:2,reason:'consulta',date:shiftDate(anchor,2),time:'15:30'},
    {id:'wa-demo-03',pet:2,reason:'vacuna',date:anchor,time:'11:00'}
  ];
}
function mergeWaRequests(visits,requests,today){
  const next=visits.map(v=>({...v}));let added=0,linked=0,known=0;const conflicts=[];
  for(const req of requests){
    if(next.some(v=>v.waId===req.id)){known++;continue}
    if(req.date<today){conflicts.push({...req,cause:'Fecha pasada'});continue}
    const same=next.find(v=>!v.waId&&activeVisit(v)&&v.pet===req.pet&&v.reason===req.reason&&v.date===req.date&&v.time===req.time);
    if(same){same.waId=req.id;same.origin='both';linked++;continue}
    if(slotOccupied(next,req)){conflicts.push({...req,cause:'Horario ocupado'});continue}
    next.push({pet:req.pet,reason:req.reason,date:req.date,time:req.time,status:'Pendiente',origin:'whatsapp',waId:req.id});added++;
  }
  return {visits:next,added,linked,known,conflicts};
}
function reconcileRequest(visits,req,date,time,today){
  if(!req||!validDate(date)||date<today||!times.includes(time)||visits.some(v=>v.waId===req.id)||slotOccupied(visits,{date,time}))return null;
  return [...visits,{pet:req.pet,reason:req.reason,date,time,status:'Pendiente',origin:'whatsapp',waId:req.id}];
}
function pendingWaConflicts(){
  return state.lastSync?mergeWaRequests(state.visits,waDemoRequests(syncAnchor),day()).conflicts:[];
}
function syncVisits(){
  const result=mergeWaRequests(state.visits,waDemoRequests(syncAnchor),day());
  state.visits=result.visits;
  state.lastSync={at:new Date().toISOString(),added:result.added,linked:result.linked,known:result.known};
  save();return result;
}
function syncSummary(){
  const last=state.lastSync;
  const conflicts=pendingWaConflicts();
  const wa=state.visits.filter(v=>v.waId).length;
  const web=state.visits.filter(v=>v.origin!=='whatsapp').length;
  const timeLabel=last&&Number.isFinite(Date.parse(last.at))?new Intl.DateTimeFormat('es-MX',{dateStyle:'short',timeStyle:'short'}).format(new Date(last.at)):'Aún no se ha sincronizado';
  const summary=last?'<p class="sync-report" role="status">'+(Number(last.added)||0)+' importadas · '+(Number(last.linked)||0)+' vinculadas · '+(Number(last.known)||0)+' ya registradas · '+conflicts.length+' por revisar.</p>':'';
  const conflictList=conflicts.map(req=>{
    const target=req.date<day()?day():req.date;
    const free=times.find(t=>!slotOccupied(state.visits,{date:target,time:t}));
    return '<article class="sync-conflict"><div><strong>'+escapeHtml(pets[req.pet].name)+' · '+escapeHtml(reasons[req.reason])+'</strong><small>'+escapeHtml(format(req.date))+' · '+req.time+' · '+escapeHtml(req.cause)+'</small></div>'+(free?'<button type="button" class="secondary" data-sync-resolve="'+req.id+'" data-sync-date="'+target+'" data-sync-time="'+free+'">'+icon('edit')+'Proponer '+free+(target!==req.date?' hoy':'')+'</button>':'<small>Libera un horario y vuelve a sincronizar.</small>')+'</article>';
  }).join('');
  return '<section class="panel sync-panel" aria-label="Sincronización de citas"><div class="sync-head"><div><p class="eyebrow">CANALES DE AGENDA</p><h2>Plataforma y WhatsApp</h2><p class="sync-note">Integración de demostración. No hay conexión real ni se envían mensajes.</p></div><span class="sync-last">'+icon('clock')+' '+escapeHtml(timeLabel)+'</span></div><div class="sync-channels"><div>'+icon('calendar')+'<span>Plataforma</span><strong>'+web+'</strong></div><div>'+icon('message')+'<span>WhatsApp (demo)</span><strong>'+wa+'</strong></div><div>'+icon('clipboard')+'<span>Por revisar</span><strong>'+conflicts.length+'</strong></div></div>'+summary+(conflictList?'<div class="sync-conflicts"><h3>Solicitudes con conflicto</h3><p>Recepción debe elegir otro horario y confirmar la cita. No se notifica al paciente.</p>'+conflictList+'</div>':'')+'</section>';
}
const sections = {recepcion:'Agenda y recepción', pacientes:'Pacientes', vacunas:'Vacunación', recordatorios:'Recordatorios'};
const sectionIcons = {recepcion:'calendar', pacientes:'folder', vacunas:'syringe', recordatorios:'bell'};
const icon = (name, css) => window.alphaIcon(name, css);
const hapticPatterns = {slot:8, registered:[14,36,18], confirmed:14, rescheduled:[10,32,10], completed:[14,36,18], reminder:12};

function haptic(action) {
  // All actions also update their visible state, including when vibration is unavailable.
  try {
    if (typeof navigator.vibrate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigator.vibrate(hapticPatterns[action]);
    }
  } catch { /* Device policy may disallow vibration. */ }
}

let lastScreen = '';
function layout(title, body, section) {
  const route = location.hash.slice(1).split('/')[0];
  const tabs = Object.entries(sections).map(([id, label]) =>
    `<a href="#${id}" ${id === section ? 'aria-current="page"' : ''}>${icon(sectionIcons[id])}<span>${label}</span></a>`
  ).join('');
  const nav = section ? `<nav class="tabs" aria-label="Panel de recepción">${tabs}</nav>` : '';
  main.innerHTML = `<section class="workspace" data-screen="${escapeHtml(route)}">
    <a class="back" href="#inicio">${icon('arrow-left')} Inicio</a>
    ${nav}<div class="desk-heading">
      <p class="eyebrow">${section ? 'PANEL DE RECEPCIÓN' : 'AGENDA DE EJEMPLO'}</p>
      <h1>${title}</h1>
    </div>${body}</section>`;
  const workspace = main.firstElementChild;
  if (lastScreen !== route) {
    workspace.classList.add('screen-enter');
    workspace.querySelectorAll('.desk-heading,.agenda-intro,.metrics,.agenda-views,.agenda-filter,.calendar,.sync-panel,.day-agenda,.booking,.patient-sheet,.vaccine-list,.booking-success').forEach((node,i)=>{
      node.classList.add('alpha-surface-enter','alpha-delay-'+Math.min(i,5));
    });
  }
  lastScreen = route;
  // Session data is synchronous. Skeletons only appear while typography is actually loading.
  if (document.fonts && document.fonts.status === 'loading') {
    const surfaces = workspace.querySelectorAll('.metrics, .calendar-grid, .patient-sheet, .vaccine-list');
    for (const surface of surfaces) surface.setAttribute('aria-busy', 'true');
    document.fonts.ready.finally(() => {
      for (const surface of surfaces) surface.removeAttribute('aria-busy');
    });
  }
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
  const intro = existing
    ? 'Elige la nueva fecha y hora. Recepción podrá confirmar el cambio.'
    : 'Elige un paciente ficticio y el horario que prefieras. Recepción revisará la solicitud.';
  layout(existing ? 'Reprogramar cita' : 'Solicitar una cita', `
    <p class="desk-lead">${intro}</p>
    <form class="panel booking">
      <div class="booking-heading">${icon('calendar')}<h2>Datos de la cita</h2></div>
      <div class="grid">
        <label>Paciente<select name="pet">${options(pets.map((p,i)=>[i,p.name+' · '+p.family]),existing?.pet)}</select></label>
        <label>Servicio<select name="reason">${options(Object.entries(reasons),existing?.reason||reason)}</select></label>
        <label>Fecha<input required type="date" name="date" min="${dateMin}" max="${dateMax}" value="${initialDate}"></label>
      </div>
      <fieldset class="time-field"><legend>${icon('clock')} Horarios disponibles</legend>
        <div class="slot-options"></div>
      </fieldset>
      <p class="availability" aria-live="polite"></p><p role="alert"></p>
      <div class="actions"><button type="submit">${icon(existing?'edit':'calendar')}${existing?'Guardar nueva fecha y hora':'Crear solicitud de ejemplo'}</button>
        <a class="sub" href="#recepcion">Volver a recepción</a></div>
    </form>`, existing?'recepcion':undefined);
  const form=main.querySelector('form'), date=form.elements.date;
  function updateTimes(preferred) {
    const free=times.filter(t=>!slotOccupied(state.visits,{date:date.value,time:t},editIndex));
    const selected=free.includes(preferred)?preferred:free[0];
    form.querySelector('.slot-options').innerHTML=times.map(t => `<label class="slot">
      <input type="radio" name="time" value="${t}" ${t===selected?'checked':''} ${free.includes(t)?'':'disabled'}>
      <span>${t}</span></label>`).join('');
    form.querySelector('[type=submit]').disabled=!free.length;
    form.querySelector('.availability').textContent=free.length
      ? free.length+' de '+times.length+' horarios disponibles.'
      : 'Este día está completo. Selecciona otra fecha.';
  }
  updateTimes(existing?.time||'11:00');
  form.addEventListener('change', event => {
    if(event.target===date)updateTimes(form.elements.time?.value);
    if(event.target.name==='time')haptic('slot');
  });
  form.onsubmit=event=>{
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(form));
    const visit={...(existing||{}),...fields,pet:Number(fields.pet),status:'Pendiente',origin:existing?.origin||'platform'};
    if(!validVisit(visit)||visit.date<dateMin||visit.date>dateMax){form.querySelector('[role=alert]').textContent='Revisa la fecha y el horario.';return}
    if(slotOccupied(state.visits,visit,editIndex)){form.querySelector('[role=alert]').textContent='Ese horario ya está ocupado. Elige otra fecha u hora.';return}
    if(existing){haptic('rescheduled');state.visits[editIndex]=visit;agenda.selected=visit.date;agenda.filter='all';agenda.service='all';agenda.search='';agendaNotice='Cita reprogramada. Queda pendiente de nueva confirmación.';save();location.hash='recepcion';return}
    state.visits.push(visit);save();haptic('registered');agenda.selected=visit.date;agenda.filter='all';agenda.service='all';agenda.search='';location.hash='solicitud/'+(state.visits.length-1);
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
  const fullDate = dayLabel(date);
  return '<button type="button" class="cal-day'+(selected?' selected':'')+(today?' today':'')+(outside?' outside':'')+'" data-day="'+date+'" tabindex="'+(selected?0:-1)+'" aria-pressed="'+selected+'" '+(today?'aria-current="date"':'')+'><span class="sr-only">'+escapeHtml(fullDate)+'. </span><span class="cal-date">'+Number(date.slice(-2))+(today?'<small>Hoy</small>':'')+'</span><span class="cal-events">'+items.slice(0,week?7:3).map(({v})=>'<span class="cal-event '+statusClass(v.status)+'"><b>'+v.time+'</b> '+escapeHtml(pets[v.pet].name)+'</span>').join('')+(items.length>(week?7:3)?'<small class="more">+'+(items.length-(week?7:3))+' más</small>':'')+'</span><span class="cal-count">'+(items.length?items.length+' cita'+(items.length===1?'':'s'):'')+'</span></button>';
}
function visitCard(v,i){
  const actionLabels={'Confirmada':'Confirmar','En consulta':'Iniciar consulta','Completada':'Completar','No asistió':'No asistió','Cancelada':'Cancelar'};
  const actionIcons={'Confirmada':'check','En consulta':'stethoscope','Completada':'circle-check','No asistió':'user','Cancelada':'x'};
  const available=transitions(v);
  return '<article class="visit-card" data-record="'+i+'"><div class="visit-time"><strong>'+v.time+'</strong><span>'+escapeHtml(format(v.date))+'</span></div><div class="visit-info"><span class="pill state '+statusClass(v.status)+'">'+v.status+'</span><span class="visit-source '+(v.waId?'is-wa':'')+'">'+icon(v.waId?'message':'calendar')+(v.origin==='both'?'Plataforma + WhatsApp (demo)':v.origin==='whatsapp'?'WhatsApp (demo)':'Plataforma')+'</span><h3>'+escapeHtml(pets[v.pet].name)+'</h3><p>'+escapeHtml(reasons[v.reason])+' · '+escapeHtml(pets[v.pet].family)+'</p><a class="sub" href="#pacientes/'+v.pet+'">Ver expediente '+icon('arrow-up-right')+'</a></div><div class="visit-actions">'+available.map(s=>'<button type="button" class="'+(['Cancelada','No asistió'].includes(s)?'secondary':'')+'" data-transition="'+escapeHtml(s)+'" data-visit="'+i+'">'+icon(actionIcons[s]) +actionLabels[s]+'</button>').join('')+(!terminalVisit(v)&&v.status!=='En consulta'?'<a class="btn secondary" href="#editar/'+i+'">'+icon('edit')+'Reprogramar</a>':'')+(v.status==='Confirmada'?'<button type="button" class="secondary" data-confirm-preview="'+i+'">'+icon('message')+'Ver confirmación</button>':'')+'</div></article>';
}
const metricIcons = {'Citas de hoy':'calendar','Pendientes':'clock','En consulta':'stethoscope','Completadas':'circle-check','Vacunas próximas':'syringe','Próximas citas confirmadas':'calendar','Vacunas por revisar':'syringe','Recordatorios simulados':'message'};
function metric(label,n){return '<div class="metric">'+icon(metricIcons[label])+'<strong>'+n+'</strong><span>'+label+'</span></div>'}
function reception({focusSelector, slide} = {}) {
  const isWeek=agenda.view==='week';
  const visibleDates=isWeek?Array.from({length:7},(_,i)=>shiftDate(weekStart(agenda.selected),i)):monthDays(agenda.selected);
  const title=isWeek?format(visibleDates[0])+' – '+format(visibleDates[6]):monthLabel(agenda.selected);
  const rows=orderedVisits(agenda.view==='list'?null:agenda.selected);
  const calendar=agenda.view==='list'?'':'<section class="calendar panel" aria-label="Calendario de citas"><div class="calendar-toolbar"><div><p class="eyebrow">AGENDA ALPHA</p><h2>'+escapeHtml(title)+'</h2></div><div class="cal-nav"><button type="button" class="secondary" data-calendar="prev" aria-label="Periodo anterior">'+icon('chevron-left')+'</button><button type="button" class="secondary" data-calendar="today">Hoy</button><button type="button" class="secondary" data-calendar="next" aria-label="Periodo siguiente">'+icon('chevron-right')+'</button></div></div><div class="calendar-grid '+(isWeek?'week':'month')+'">'+weekdayShort.map(d=>'<div class="weekday">'+d+'</div>').join('')+visibleDates.map(d=>calendarCell(d,isWeek)).join('')+'</div><div class="cal-legend">'+statuses.map(s=>'<span><i class="'+statusClass(s)+'"></i>'+s+'</span>').join('')+'</div></section>';
  const filter='<form class="agenda-filter panel"><label>Buscar paciente o familia<input name="search" placeholder="Ej. Mora, familia Nube" value="'+escapeHtml(agenda.search)+'"></label><label>Estado<select name="filter">'+options([['all','Todos'],...statuses.map(s=>[s,s])],agenda.filter)+'</select></label><label>Servicio<select name="service">'+options([['all','Todos'],...Object.entries(reasons)],agenda.service)+'</select></label><div class="filter-actions"><button type="submit">'+icon('filter')+'Filtrar</button><button type="button" class="secondary" data-calendar="reset">Limpiar</button></div></form>';
  layout('Agenda y recepción','<div class="agenda-intro"><p>Organiza las solicitudes, controla la disponibilidad y acompaña cada consulta de Alpha.</p><a class="btn" href="#cita/consulta/'+(agenda.selected<day()?day():agenda.selected)+'">'+icon('plus')+'Nueva cita</a><button type="button" class="secondary sync-trigger" data-sync-visits>'+icon('refresh')+'Sincronizar citas</button></div><div class="metrics agenda-metrics" aria-live="polite">'+[['Citas de hoy',state.visits.filter(v=>v.date===day()&&activeVisit(v)).length],['Pendientes',state.visits.filter(v=>v.status==='Pendiente').length],['En consulta',state.visits.filter(v=>v.status==='En consulta').length],['Completadas',state.visits.filter(v=>v.status==='Completada').length],['Vacunas próximas',pets.length]].map(([l,n])=>metric(l,n)).join('')+'</div>'+syncSummary()+(agendaNotice?'<p class="status" role="status">'+escapeHtml(agendaNotice)+'</p>':'')+'<div class="agenda-views" role="group" aria-label="Vista del calendario">'+[['month','Mes'],['week','Semana'],['list','Todas las citas']].map(([v,l])=>'<button type="button" class="secondary'+(agenda.view===v?' active':'')+'" data-view="'+v+'" aria-pressed="'+(agenda.view===v)+'">'+icon(({month:'calendar',week:'clock',list:'list'})[v])+l+'</button>').join('')+'</div>'+filter+calendar+'<section class="day-agenda"><div class="row day-head"><div><p class="eyebrow">DETALLE DE CITAS</p><h2>'+escapeHtml(agenda.view==='list'?'Todas las citas':dayLabel(agenda.selected))+'</h2></div><span class="pill">'+rows.length+' cita'+(rows.length===1?'':'s')+'</span></div><div class="visits">'+(rows.length?rows.map(({v,i})=>visitCard(v,i)).join(''):'<div class="empty-agenda">No hay citas que coincidan con esta selección.<br><a class="sub" href="#cita/consulta/'+(agenda.selected<day()?day():agenda.selected)+'">Registrar una cita de ejemplo '+icon('arrow-right')+'</a></div>')+'</div></section><dialog id="confirm-dialog" aria-labelledby="confirm-title" class="panel confirm-dialog"><div class="row"><h2 id="confirm-title">Confirmación de cita</h2><button type="button" class="secondary" data-close-dialog aria-label="Cerrar">'+icon('x')+'</button></div><div class="wa-preview"><div class="wa-head"><img src="alpha-avatar.webp" alt="">Alpha Clínica Veterinaria · Simulación</div><div class="wa-bubble"><p id="confirm-text"></p><small>Vista previa · No enviado</small></div></div><button type="button" data-close-dialog>Listo</button></dialog>','recepcion');
  if (slide) {
    const grid=main.querySelector('.calendar-grid');
    grid?.classList.add('calendar-changing',slide<0?'calendar-backward':'calendar-forward');
  }
  if (focusSelector) main.querySelector(focusSelector)?.focus({preventScroll:true});
  main.querySelector('.agenda-filter').onsubmit=event=>{
    event.preventDefault();
    const fields=new FormData(event.currentTarget);
    agenda.search=String(fields.get('search')||'').slice(0,100);
    agenda.filter=String(fields.get('filter'));
    agenda.service=String(fields.get('service'));
    reception({focusSelector:'.agenda-filter [type=submit]'});
  };
}
function reminders(){
  const rows=state.visits.filter(v=>v.status==='Confirmada'&&v.date>=day()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const confirmed=rows.map(v=>'<article class="panel"><span class="pill confirmed">Cita confirmada</span><h3>'+escapeHtml(pets[v.pet].name)+'</h3><p>'+escapeHtml(visitSummary(v))+'</p><div class="wa-preview"><div class="wa-head"><img src="alpha-avatar.webp" alt="">Alpha Clínica Veterinaria · Simulación</div><div class="wa-bubble"><p>Hola, '+escapeHtml(pets[v.pet].family)+'. Le recordamos la cita de '+escapeHtml(pets[v.pet].name)+' el '+format(v.date)+' a las '+v.time+'. Gracias por confiar en Alpha.</p><small>Ejemplo · No enviado</small></div></div></article>').join('');
  layout('Centro de recordatorios','<p>Revisa las confirmaciones de próximas citas y el seguimiento preventivo. No se envían mensajes reales.</p><div class="metrics">'+metric('Próximas citas confirmadas',rows.length)+metric('Vacunas por revisar',pets.length-state.reminders.length)+metric('Recordatorios simulados',state.reminders.length)+'</div><div class="row"><h2>Recordatorios de citas</h2><a class="btn secondary" href="#vacunas">Recordatorios de vacunas '+icon('arrow-right')+'</a></div>'+(confirmed||'<p class="empty-agenda">No hay citas confirmadas próximas.</p>'),'recordatorios');
}
function patients(id){
  const index=pets[id] && /^\d+$/.test(id)?Number(id):0, p=pets[index];
  const history=state.visits.filter(v=>v.pet===index).map(v=>'<p class="record">'+visitSummary(v)+' · '+v.status+'</p>').join('');
  layout('Expedientes de pacientes','<label>Seleccionar paciente<select id="patient">'+options(pets.map((p,i)=>[i,p.name]),index)+'</select></label><article class="panel patient-sheet"><div class="patient-heading"><span class="patient-avatar">'+icon(index===0?'cat':'paw')+'</span><div><small>EXPEDIENTE</small><h2>'+p.name+'</h2></div></div><p>'+p.detail+' · '+p.family+'</p><h3>'+icon('history')+'Historial</h3><p>'+p.note+'</p>'+history+'<h3>'+icon('syringe')+'Próxima vacuna de ejemplo</h3><p>'+p.vaccine+' · '+format(state.due[index])+'</p><a class="sub" href="#vacunas">Ver calendario '+icon('arrow-right')+'</a></article>','pacientes');
  document.querySelector('#patient').onchange=e=>{location.hash='pacientes/'+e.target.value;};
}
function vaccines(){
  const rows=pets.map((p,i)=>'<article class="panel vaccine-panel"><div class="row"><div><span class="pill">'+format(state.due[i])+'</span><h2>'+p.name+' · '+p.vaccine+'</h2><p>'+p.family+'</p></div></div>'+(state.reminders.includes(i)?'<p class="status" role="status" tabindex="-1">'+icon('check')+'Simulación completada · Sin envío real</p>':'<details><summary>'+icon('message')+'Vista previa de WhatsApp</summary><div class="wa-preview"><div class="wa-head"><img src="alpha-avatar.webp" alt=""> Alpha Clínica Veterinaria · Simulación</div><div class="wa-bubble"><p>Hola, '+p.family+'. Les saludamos de Alpha Clínica Veterinaria. Les recordamos que la próxima vacuna de '+p.name+' ('+p.vaccine+') está prevista para el '+format(state.due[i])+'. Pueden solicitar una cita con recepción. Gracias por confiar en nosotros.</p><small>Ejemplo · No enviado</small></div></div><button data-remind="'+i+'">Simular recordatorio</button></details>')+'</article>').join('');
  layout('Calendario de vacunación','<p>Fechas y vacunas ficticias para probar el seguimiento. La vista previa simula un recordatorio de WhatsApp.</p><div class="vaccine-list">'+rows+'</div>','vacunas');
}
main.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-sync-visits')){
    try{const result=syncVisits();agenda.view='list';agenda.filter='all';agenda.service='all';agenda.search='';agendaNotice='Sincronización de ejemplo completada. '+result.added+' citas nuevas pendientes de confirmación.';haptic('confirmed')}catch{agendaNotice='No se pudo sincronizar. Inténtalo nuevamente.'}
    reception({focusSelector:'[data-sync-visits]'});
    main.querySelector('.sync-panel')?.classList.add('sync-animate');
    main.querySelector('.sync-trigger')?.classList.add('sync-animate');
    main.querySelector('.day-agenda')?.classList.add('agenda-animate');return;
  }
  if(b.hasAttribute('data-sync-resolve')){
    const req=pendingWaConflicts().find(x=>x.id===b.dataset.syncResolve);
    if(!req)return;
    const next=reconcileRequest(state.visits,req,b.dataset.syncDate,b.dataset.syncTime,day());
    if(!next){agendaNotice='El horario ya no está disponible. Revisa la agenda.'}else{state.visits=next;save();agendaNotice='Solicitud de WhatsApp agregada al nuevo horario. Pendiente de confirmación.';haptic('rescheduled')}
    reception({focusSelector:'[data-sync-visits]'});return;
  }
  if(b.hasAttribute('data-remind')){const i=Number(b.dataset.remind);if(pets[i]&&!state.reminders.includes(i)){state.reminders.push(i);save();haptic('reminder');vaccines();main.querySelectorAll('.vaccine-panel')[i]?.querySelector('.status')?.focus()}return}
  if(b.hasAttribute('data-view')){
    agenda.view=b.dataset.view;agendaNotice='';
    reception({focusSelector:'[data-view="'+agenda.view+'"]',slide:1});return;
  }
  if(b.hasAttribute('data-day')&&validDate(b.dataset.day)){agenda.selected=b.dataset.day;agendaNotice='';
    reception();main.querySelector('.day-agenda')?.classList.add('agenda-animate');const heading=main.querySelector('.day-head h2');heading.tabIndex=-1;
    heading.focus({preventScroll:true});heading.scrollIntoView({block:'nearest'});return}
  if(b.hasAttribute('data-calendar')){
    const action=b.dataset.calendar;agendaNotice='';
    if(action==='reset'){agenda.search='';agenda.filter='all';agenda.service='all'}
    else if(action==='today')agenda.selected=day();
    else if(action==='prev'||action==='next'){const delta=action==='prev'?-1:1;agenda.selected=agenda.view==='week'?shiftDate(agenda.selected,7*delta):shiftMonth(agenda.selected,delta)}
    reception({focusSelector:'[data-calendar="'+action+'"]',slide:action==='prev'?-1:action==='next'||action==='today'?1:0});return;
  }
  if(b.hasAttribute('data-transition')){
    const i=Number(b.dataset.visit),v=state.visits[i],next=b.dataset.transition;
    if(!v||!transitions(v).includes(next))return;
    if(next==='Cancelada'&&!window.confirm('¿Cancelar esta cita de ejemplo?'))return;
    v.status=next;save();if(next==='Confirmada')haptic('confirmed');if(next==='Completada')haptic('completed');agendaNotice='Cita de '+pets[v.pet].name+' actualizada: '+next+'.';
    reception({focusSelector:'[data-record="'+i+'"] .sub'});return;
  }
  if(b.hasAttribute('data-confirm-preview')){
    const v=state.visits[Number(b.dataset.confirmPreview)];if(!v||v.status!=='Confirmada')return;
    const dialog=main.querySelector('#confirm-dialog');dialog.querySelector('#confirm-text').textContent='Hola, '+pets[v.pet].family+'. Confirmamos la cita de '+pets[v.pet].name+' para el '+format(v.date)+' a las '+v.time+'. Gracias por confiar en Alpha Clínica Veterinaria.';
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');return;
  }
  if(b.hasAttribute('data-close-dialog')){const dialog=main.querySelector('#confirm-dialog');if(typeof dialog?.close==='function')dialog.close();else dialog?.removeAttribute('open')}
});
main.addEventListener('keydown', event => {
  const cell=event.target.closest('[data-day]');
  if (!cell) return;
  const increments={ArrowRight:1, ArrowLeft:-1, ArrowDown:7, ArrowUp:-7};
  if (!Object.hasOwn(increments,event.key)) return;
  event.preventDefault();
  const previous=agenda.selected;
  agenda.selected=shiftDate(cell.dataset.day,increments[event.key]);
  const periodChanged=agenda.view==='week'
    ? weekStart(previous)!==weekStart(agenda.selected)
    : monthStart(previous)!==monthStart(agenda.selected);
  reception({focusSelector:'[data-day="'+agenda.selected+'"]',slide:periodChanged?Math.sign(increments[event.key]):0});
});
function render(){
  window.AlphaPublic?.dispose();
  const [route,id,date]=location.hash.slice(1).split('/');
  if(route==='cita')appointment(id,date);
  else if(route==='editar'&&/^\d+$/.test(id))appointment(null,null,Number(id));
  else if(route==='recepcion')reception();
  else if(route==='pacientes')patients(id);
  else if(route==='vacunas')vaccines();
  else if(route==='recordatorios')reminders();
  else if(route==='solicitud' && /^\d+$/.test(id) && state.visits[id]){
    const v=state.visits[id];
    layout('Solicitud registrada','<div class="panel booking-success"><div class="success-mark">'+icon('check','success-check')+'</div><h2>'+pets[v.pet].name+'</h2><p>'+visitSummary(v)+'</p><p>Estado en recepción · '+v.status+'</p><a class="btn" href="#recepcion">Ir a recepción '+icon('arrow-right')+'</a></div>');
  } else {
    lastScreen = '';
    main.replaceChildren(document.querySelector('#home').content.cloneNode(true));
    window.AlphaPublic?.init(main);
  }
  main.focus({preventScroll:true});
  if(['servicios','clinica','ubicacion','opiniones'].includes(route))document.getElementById(route)?.scrollIntoView();else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);render();
