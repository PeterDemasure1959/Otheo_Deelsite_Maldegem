'use strict';

const $ = selector => document.querySelector(selector);
const tasks = new Map();
const localKey = 'ot-maldegem-v2:' + location.pathname;
const login = $('#login');
let config, shared, token, busy = false, onlyOpen = false;

function message(text, error = false) {
  $('#note').textContent = text;
  $('#note').classList.toggle('error', error);
}

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

// Alleen vet en cursief, geen HTML uit gegevensbestanden invoegen.
function format(node, item) {
  node.append(element('b', item.titel), ' – ');
  for (const part of item.tekst.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
    if (part.startsWith('**')) node.append(element('b', part.slice(2,-2)));
    else if (part.startsWith('*')) node.append(element('i', part.slice(1,-1)));
    else node.append(part);
  }
}

function build(groups) {
  groups.forEach((group, i) => {
    const section = element('section','');
    const heading = element('h2', (i+1) + '. ' + group.titel);
    const badge = element('span','');
    badge.className = 'badge';
    const row = element('div','');
    row.className = 'row';
    row.append(heading,badge);
    section.append(row);
    for (const item of group.items) {
      if (!item.id) {
        const tip = element('p','');
        format(tip,item);
        section.append(tip);
        continue;
      }
      if (!/^[a-z][a-z0-9_-]{0,63}$/.test(item.id) || tasks.has(item.id))
        throw Error('Ongeldige of dubbele id in actiepunten.json');
      const el = $('#task').content.firstElementChild.cloneNode(true);
      const box = el.querySelector('input');
      box.id = item.id;
      const form = el.querySelector('form');
      const details = el.querySelector('details');
      format(el.querySelector('.check span'),item);
      const task = {el,box,form,details,dirty:false};
      tasks.set(item.id,task);
      form.oninput = () => {task.dirty = true;};
      form.onreset = () => {
        task.dirty = false;
        details.open = false;
        queueMicrotask(render);
      };
      box.onchange = () => save(task,{done:box.checked});
      form.onsubmit = event => {
        event.preventDefault();
        save(task,Object.fromEntries(new FormData(form)),true);
      };
      section.append(el);
    }
    $('#list').append(section);
  });
}

function render() {
  let total = 0;
  for (const task of tasks.values()) {
    const {state:s,el,box,form,dirty} = task;
    box.checked = s.done;
    total += Number(s.done);
    el.hidden = onlyOpen && s.done && !dirty;
    const date = d => d && d.split('-').reverse().join('/');
    el.querySelector('.meta').textContent = [
      s.owner, s.due && 'Tegen '+date(s.due), s.finished && 'Afgewerkt op '+date(s.finished)
    ].filter(Boolean).join(' · ') + (s.notes ? '\n'+s.notes : '');
    if (!dirty) {
      for (const key of ['owner','due','notes']) form.elements[key].value = s[key] || '';
      task.base = s.rev;
    }
    form.querySelector('output').textContent = task.base !== s.rev ?
      'Intussen gewijzigd. Kopieer je tekst en kies Annuleren om de nieuwe gegevens te laden.' : '';
  }
  for (const section of document.querySelectorAll('section')) {
    const n = section.querySelectorAll('article').length;
    if (n) {
      section.querySelector('.badge').textContent = section.querySelectorAll(':checked').length+' / '+n;
      section.hidden = !section.querySelector('article:not([hidden])');
    }
  }
  $('#count').textContent = total+' van '+tasks.size+' afgerond';
  $('#percent').textContent = Math.round(100*total/tasks.size)+'%';
  $('progress').max = tasks.size;
  $('progress').value = total;
  $('#summary').hidden = $('#list').hidden = false;
}

function apply(rows) {
  for (const [id,task] of tasks) {
    task.state = rows.find(row=>row.id===id) ||
      {id,done:false,owner:'',due:null,notes:'',finished:null,rev:0};
  }
  render();
}

function localRead() {
  const rows = localStorage.getItem(localKey);
  if (rows) return JSON.parse(rows);
  const old = localStorage.getItem('maldegem-otheo-v1:'+location.pathname);
  const ids = ['social','logo','palette','photos','links','layout','articles','week53'];
  return ids.filter((id,i)=>old?.[i]==='1').map(id=>({id,done:true,rev:0,owner:'',notes:''}));
}

function localWrite(p) {
  const rows = localRead();
  const old = rows.find(r=>r.id===p.id);
  if ((old?.rev || 0)!==p.rev) throw Error('409');
  const today = new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Brussels'});
  const next = {...p,rev:p.rev+1,finished:p.done ? old?.finished || today : null};
  const result = [...rows.filter(r=>r.id!==p.id),next];
  localStorage.setItem(localKey,JSON.stringify(result));
  return result;
}

async function post(path, body) {
  const headers = {apikey:config.publishableKey,'Content-Type':'application/json'};
  if (token) headers.Authorization = 'Bearer '+token;
  const response = await fetch(config.url+path,{
    method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(12000)
  });
  if (!response.ok) throw Error(String(response.status));
  return response.status===204 ? null : response.json();
}

function lock(value) {
  busy = value;
  for (const control of document.querySelectorAll('input,textarea,button')) control.disabled = value;
}

async function sync(task, change, editing=false) {
  if (busy) return;
  lock(true);
  if (task) message('Bezig met bewaren…');
  try {
    const p = task ? {...task.state,...change} : null;
    const rows = shared ? await post('/rest/v1/rpc/ot_checklist',p ? {p} : {})
                        : p ? localWrite(p) : localRead();
    if (editing) {
      task.dirty = false;
      task.details.open = false;
    }
    if (shared) {
      login.hidden = true;
      $('#logout').hidden = $('#refresh').hidden = false;
    }
    apply(rows);
    message(shared ? 'Gedeelde lijst · bijgewerkt om '+new Date().toLocaleTimeString('nl-BE')
                   : 'Lokale versie · alleen bewaard in deze browser.');
  } catch (e) {
    if (task) task.box.checked = task.state.done;
    if (e.message==='409') {
      try {
        apply(shared ? await post('/rest/v1/rpc/ot_checklist',{}) : localRead());
        message('Een andere gebruiker was je voor. Controleer de nieuwe stand.',true);
      } catch { message('Conflict. Vernieuw de pagina.',true); }
    } else if (shared && ['401','403'].includes(e.message)) {
      token = null;
      $('#list').hidden = $('#summary').hidden = $('#logout').hidden = true;
      login.hidden = false;
      message('Geen toegang of sessie verlopen. Meld je opnieuw aan.',true);
    } else {
      message(task ? 'Opslag niet bevestigd. Controleer de stand voor je opnieuw probeert.'
                   : 'Laden mislukt. Controleer de verbinding en de instellingen.',true);
      if (shared && $('#summary').hidden) token = null;
    }
  } finally {lock(false);}
}

function save(task,change,editing=false) {
  if (task.dirty && (!editing || task.base!==task.state.rev)) {
    task.box.checked = task.state.done;
    task.details.open = true;
    message('Bewaar of annuleer eerst de gewijzigde details.',true);
    return;
  }
  sync(task,change,editing);
}

login.onsubmit = async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(login));
  lock(true);
  try {
    const result = await post('/auth/v1/token?grant_type=password',data);
    token = result.access_token;
    login.reset();
  } catch {
    message('Aanmelden mislukt. Controleer je gegevens en verbinding.',true);
  } finally {lock(false);}
  if (token) await sync();
};

$('#logout').onclick = async () => {
  lock(true);
  try {await post('/auth/v1/logout?scope=local',{});} finally {location.reload();}
};
$('#filter').onclick = () => {
  onlyOpen = !onlyOpen;
  $('#filter').textContent = onlyOpen ? 'Alles tonen' : 'Alleen openstaande';
  $('#filter').setAttribute('aria-pressed',String(onlyOpen));
  render();
};
$('#print').onclick = () => window.print();
$('#refresh').onclick = () => sync();

async function start() {
  if (location.protocol==='file:') {
    message('Start in de projectmap python3 -m http.server 8000 en open http://localhost:8000/',true);
    return;
  }
  const response = await fetch('actiepunten.json',{cache:'no-store'});
  const data = await response.json();
  config = data.supabase;
  build(data.rubrieken);
  shared = Boolean(config.url || config.publishableKey);
  if (shared) {
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.url) ||
        !config.publishableKey.startsWith('sb_publishable_')) throw Error('Configuratie');
    login.hidden = false;
    message('Meld je aan voor de gedeelde actielijst.');
    const poll = () => {if (token && !document.hidden && !busy && !document.activeElement.closest('details form')) sync();};
    setInterval(poll,15000);
    document.addEventListener('visibilitychange',poll);
  } else if (['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
    await sync();
    window.addEventListener('storage',e=>{if(e.key===localKey) sync();});
  } else {
    message('De beheerder moet de centrale opslag nog instellen.',true);
  }
}
start().catch(()=>message('Controleer actiepunten.json en de Supabase-instellingen.',true));
