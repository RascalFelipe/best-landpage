import {students, teacherStudents, livia, attendance, changes, saveCalendar} from './tour-api.js';

const date = '2026-11-18';
const newcomer = {id:'tour-sofia', name:'Sofia', reference:'SOFIA', active:true, currentStage:'A2a', progress:0,
  teacherId:'felipe', teacherName:'Felipe', profile:null, schedule:[{weekday:6,startTime:'08:00',endTime:'09:00'}], weekdays:[6]};
const days = ['Seg','Ter','Qua','Qui','Sex','Sáb'];
const knownClass = () => attendance.find(r => r.studentId === livia.id && r.date === date && !r.groupId);
const changed = () => changes.dispatchEvent(new Event('change'));
const text = (el, selector, value) => { el.querySelector(selector).textContent = value; };
const labels = {attended:'Concluída',scheduled:'Agendada',cancelled:'Cancelada',rescheduled:'Remarcada'};

export function agendaTour(root, notify) {
  let step = 0, assigned = false, announced = false, selected = false, progressVisible = false;
  if (!livia.schedule.some(slot => slot.weekday === 3)) {
    livia.schedule.push({weekday:3,startTime:'09:00',endTime:'10:00'});
    livia.weekdays.push(3);
  }
  function reset() {
    for (const list of [students,teacherStudents]) {
      const index = list.findIndex(s => s.id === newcomer.id);
      if (index >= 0) list.splice(index,1);
    }
    const record = knownClass();
    if (record) attendance.splice(attendance.indexOf(record),1);
    assigned = false; announced = false; selected = false; progressVisible = false;
    changed();
  }
  function deliver() {
    assigned = true;
    if (teacherStudents.some(s => s.id === newcomer.id)) return;
    students.push(newcomer); teacherStudents.push(newcomer); changed();
  }
  function register() {
    if (knownClass()?.status !== 'attended') saveCalendar({action:'setAttendance',studentId:livia.id,date,status:'attended',note:''});
    selected = true;
  }
  function counts() {
    const dates = new Set();
    for (let i = 1; i <= 30; i++) {
      const day = new Date(Date.UTC(2026,10,i)).getUTCDay();
      if (livia.weekdays.includes(day)) dates.add('2026-11-'+String(i).padStart(2,'0'));
    }
    const records = attendance.filter(r => r.studentId===livia.id && !r.groupId && r.date.startsWith('2026-11'));
    records.forEach(r => dates.add(r.date));
    const before = records.filter(r => r.date!==date && r.status==='attended').length;
    return {before, after:before + Number(knownClass()?.status==='attended'), total:dates.size};
  }
  function school() {
    root.innerHTML = '<div class="gw-panel"><header class="gw-head"><small>Agenda da escola</small><h2>Atribuir aula</h2></header><div class="gw-person"><i>S</i><div><strong>Sofia</strong><small>Nova aluna · Aula individual</small></div></div><dl class="gw-fields"><div><dt>Professor</dt><dd>Felipe</dd></div><div><dt>Recorrência</dt><dd>Todos os sábados</dd></div><div><dt>Horário</dt><dd>08:00 – 09:00</dd></div></dl><div class="gw-actions"><span role="status" data-schedule-status></span><button class="gw-primary" data-act="assign">Atribuir a Felipe</button></div></div>';
    schoolState();
  }
  function schoolState() {
    text(root,'[data-schedule-status]', assigned ? 'Horário reservado para Sofia.' : 'Horário disponível');
    const button=root.querySelector('[data-act="assign"]');
    button.textContent=assigned ? 'Ver na agenda de Felipe' : 'Atribuir a Felipe';
    button.classList.toggle('gw-confirmed',assigned);
  }
  function calendar() {
    const headers = days.map((d,i)=>'<th scope="col" data-day="'+i+'">'+d+' <b>'+ (16+i) +'</b></th>').join('');
    const rows = [8,9,10].map(hour=>{
      const cells=days.map((_,i)=>{
        const weekday=i+1;
        const student=teacherStudents.find(s => (s!==newcomer || announced) && s.schedule.some(slot => slot.weekday===weekday && parseInt(slot.startTime,10)===hour));
        const wed=weekday===3 && hour===9;
        const name=student?.name;
        const dateKey='2026-11-'+(16+i);
        const status=student && (attendance.find(r=>r.studentId===student.id && r.date===dateKey && !r.groupId)?.status || 'scheduled');
        const body=name ? '<'+(wed?'button type="button" data-act="select"':'div')+' class="gw-event '+status+'"'+(student===newcomer?' data-arrival':'')+'><strong>'+name+'</strong><small>'+labels[status]+'</small></'+(wed?'button':'div')+'>' : '';
        return '<td data-day="'+i+'"'+(weekday===6 && hour===8?' data-saturday':'')+'>'+body+'</td>';
      }).join('');
      return '<tr><th scope="row">'+String(hour).padStart(2,'0')+':00</th>'+cells+'</tr>';
    }).join('');
    root.innerHTML='<div class="gw-panel"><header class="gw-head"><small>Agenda de Felipe</small><h2>Calendário de aulas</h2><p>16 a 22 de novembro de 2026</p></header><table class="gw-week"><thead><tr><th scope="col">Hora</th>'+headers+'</tr></thead><tbody>'+rows+'</tbody></table><div class="gw-detail" data-record hidden><div><small>Quarta-feira · 18 de novembro</small><strong>Lívia · 09:00 – 10:00</strong></div><button class="gw-primary" data-act="register">Marcar como concluída</button></div><p class="gw-notice" data-cal-status role="status"></p></div>';
    const record=knownClass();
    root.querySelector('[data-record]').hidden=!selected;
    if (selected) root.querySelector('[data-act="select"]').classList.add('gw-selected');
    if (record?.status==='attended') {
      const btn=root.querySelector('[data-act="register"]');btn.classList.add('gw-confirmed');btn.textContent='Presença registrada';
    }
    text(root,'[data-cal-status]',record?.status==='attended' ? 'O registro de Lívia foi salvo.' :
      step===1 && announced ? 'Sofia entrou na agenda de sábado às 08:00.' : '');
  }
  function progress() {
    root.innerHTML='<div class="gw-panel"><header class="gw-head"><small>Meu acompanhamento</small><h2>Progresso de novembro</h2></header><div class="gw-person"><i>L</i><div><strong>Lívia</strong><small>Aulas individuais com Felipe</small></div></div><div class="gw-progress-heading"><strong>Aulas concluídas</strong><b data-percent></b></div><div class="gw-meter" role="progressbar" aria-label="Aulas concluídas no mês"><i></i></div><p data-total></p><div class="gw-receipt" role="status" data-receipt></div></div>';
    paintProgress();
  }
  function paintProgress() {
    const {before,after,total}=counts(), n=progressVisible ? after : before;
    const percent=Math.round(100*n/total), meter=root.querySelector('.gw-meter');
    meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(total));meter.setAttribute('aria-valuenow',String(n));
    meter.setAttribute('aria-valuetext', n+' de '+total+' aulas concluídas');
    meter.firstElementChild.style.width=percent+'%';
    text(root,'[data-percent]',percent+'%');text(root,'[data-total]',n+' de '+total+' aulas concluídas no mês.');
    text(root,'[data-receipt]',progressVisible ? '✓  Quarta, 18/11 às 09:00 · Presença registrada' : 'Quarta, 18/11 às 09:00 · Atualizando presença…');
  }
  function arrive(audible) {
    const isNew=!announced;deliver();announced=true;calendar();
    if(isNew) {
      root.querySelector('[data-arrival]')?.classList.add('gw-pop');
      if(audible) notify('pop');
    }
  }
  function enter(index) {
    step=index;
    if (step===0) return school();
    assigned=true;
    if (step>1) {deliver();announced=true;}
    if (step===3) {register();progressVisible=false;progress();return;}
    selected=step===2 && knownClass()?.status==='attended';
    calendar();
  }
  function act(action,manual=false) {
    if(action==='assign' && step===0) {
      if(manual && assigned) {notify('advance');return;}
      deliver();schoolState();
    } else if(action==='arrive' && step===1) arrive(true);
    else if(action==='select' && (step===1 || step===2)) { deliver();announced=true;selected=true;calendar();if(manual)root.querySelector('[data-act="register"]').focus({preventScroll:true}); }
    else if(action==='register' && (step===1 || step===2)) {
      if(manual && knownClass()?.status==='attended') {notify('step',{step:3});return;}
      register();calendar();
      if(manual) notify('step',{step:3});
    } else if(action==='progress' && step===3) {progressVisible=true;paintProgress();}
  }
  return {reset,enter,act};
}
