const {skills, interests} = JSON.parse(document.querySelector('#catalog').textContent);
const icons=['M8 6L2 12l6 6M16 6l6 6-6 6M14 3l-4 18','M4 20V12M12 20V4M20 20V8','M3 6a9 4 0 1 0 18 0a9 4 0 1 0-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0','M2 4h20v16H2zM2 9h20M6 6.5h1','M3 3h18v18H3zM6 9l4 3-4 3m7 0h4','M4 16L17 3l4 4-13 13-5 1zM14 6l4 4','M9 2h6v6H9zM12 8v4M5 16v-4h14v4M2 16h6v6H2zM16 16h6v6h-6z','M2 4h20v16H2zM6 9l3 3-3 3m6 0h5','M9 18c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM10 22h4','M4 4h16v16H4zM8 12l3 3 6-6','M3 4h18v16H3zM3 10h18M3 15h18M9 10v10','M17 10a7 7 0 11-14 0 7 7 0 1114 0M15 15l6 6'];
const colors=['#eee8ff;--ink:#6744ce','#ddf5ef;--ink:#087761','#e6efff;--ink:#346acf','#fff0df;--ink:#bb5416','#fff6ce;--ink:#856500','#ffe6f2;--ink:#bf377b'];
const app=document.querySelector('#app'), answers=[new Set(),new Set()];
let step=0;
function render(){
 app.innerHTML='<aside>'+['Skills','Interests','Results'].map((label,k)=>'<span class="'+(step>=k?'active':'')+'"><b>'+(step>k?'✓':k+1)+'</b>'+label+'</span>').join('<i></i>')+'</aside>';
 if(step===2){results();return}
 const list=step?interests:skills, selected=answers[step];
 app.innerHTML+='<h2>'+(step?'What do you enjoy doing?':'What skills do you have?')+'</h2><p>'+(step?'Choose one or more activities that interest you.':'Select all that apply, even if you’re still learning.')+'</p><div class="grid">'+list.map((label,k)=>
 '<button aria-pressed="'+selected.has(k)+'"><em style="--bg:'+colors[k%6]+'"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="'+icons[step?[1,2,3,5,11,6,7,9,10][k]:k]+'"/></svg></em>'+label+'</button>').join('')+'</div><p role="alert" id="error"></p><div class="row">'+(step?'<button onclick="go(0)">← Back</button>':'')+'<span aria-live="polite">'+selected.size+' selected</span><button class="primary">'+(step?'See results':'Continue')+' &nbsp; →</button></div>';
 app.querySelectorAll('.grid button').forEach((btn,k)=>btn.onclick=()=>{
  selected.has(k)?selected.delete(k):selected.add(k);
  btn.setAttribute('aria-pressed',selected.has(k));
  app.querySelector('.row span').textContent=selected.size+' selected';
  app.querySelector('#error').textContent='';
 });
 app.querySelector('.primary').onclick=()=>{
  if(selected.size) { if(step===0)go(1); else requestReport(); }
  else app.querySelector('#error').textContent='Select at least one '+(step?'interest':'skill')+' to continue.';
 };
}
let current, saved;
async function api(path, method='GET', profile){
  const response=await fetch('/api/'+path,{
    method, headers:{'Content-Type':'application/json'},
    body:JSON.stringify(profile)
  });
  if(!response.ok) throw Error('Unable to complete request');
  return response.status===204 ? null : response.json();
}
function go(n){
  step=n;
  render();
  app.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function showReport(report, archived){
  current=report;
  saved=archived;
  [skills,interests].forEach((list,k)=>{
    answers[k]=new Set(report.profile[k?'interests':'skills'].map(v=>list.indexOf(v)));
  });
  go(2);
}
async function requestReport(){
  const profile={
    skills:[...answers[0]].map(k=>skills[k]),
    interests:[...answers[1]].map(k=>interests[k])
  };
  const btn=app.querySelector('.primary');
  btn.disabled=true;
  try{
    const report=await api('recommend','POST',profile);
    if(btn.isConnected)showReport(report,false);
  }catch{
    btn.disabled=false;
    if(btn.isConnected)app.querySelector('#error').textContent='Check the Python server and try again.';
  }
}
function results(){
  const {ranking,winners,profile}=current;
  const partial=winners[0].tier===1;
  app.innerHTML+=`
    <small>YOUR CAREER REPORT</small>
    <h2>${partial?'Partial recommendations':winners.length>1?'Joint best matches':'Your best match'}</h2>
    <p>${partial?'No role matched both groups. These are starting points.':'Based on both skills and interests.'}</p>
    ${winners.map(r=>`<div class="result">
      <h2>${r.name} · ${r.score}/12</h2>
      <meter min="0" max="12" value="${r.score}"></meter>
      <p>${r.work}</p>
      <h3>Why it fits</h3>${r.matched.join(' · ')}
      <p>${r.reason} — ${r.ns} skill(s) × 2 + ${r.ni} interest(s) × 3 = ${r.score}</p>
      <h3>Practise next</h3>${r.gap.join(', ')||'Apply your skills in a project.'}
      <p>${r.task}</p></div>`).join('')}
    <p>Skills selected — ${profile.skills.join(', ')}</p>
    <p>Interests selected — ${profile.interests.join(', ')}</p>
    <details><summary>Compare all six roles</summary>
      <p>Matches in both groups rank above matches in just one. Points break ties within a group.</p>
      ${ranking.map(r=>`<h3>${r.name} · ${r.score}/12</h3><p>${r.reason} ${r.matched.join(' · ')}</p>`).join('')}
    </details>
    <div class="row"><button onclick="go(1)">← Edit answers</button>
    <button id="save" ${saved?'disabled':''}>${saved?'Saved locally':'Save on this PC'}</button>
    <button class="primary" onclick="window.print()">Print / Save PDF</button></div>`;
  const btn=document.querySelector('#save');
  btn.onclick=async()=>{
    btn.disabled=true;
    try{
      await api('reports','POST',profile);
      btn.textContent='Saved locally';
    }catch{btn.disabled=false;btn.textContent='Retry save'}
  };
}
async function historyView(){
  const back=step;
  app.innerHTML='<h2>Saved reports</h2><p>Visible to anyone using this local app.</p><div id="entries"></div><button onclick="go('+back+')">← Return</button>';
  const box=document.querySelector('#entries');
  try{
    const entries=await api('reports');
    if(!entries.length)box.innerHTML='<h3>No reports saved yet.</h3>';
    entries.forEach(item=>{
      const entry=document.createElement('div');
      entry.className='entry';
      entry.innerHTML=`<h3>${item.report.winners.map(r=>r.name).join(' / ')}</h3>
        <p>${new Date(item.created.replace(' ','T')+'Z').toLocaleString()}</p>
        <div class="row"><button>View report</button><button>Delete</button></div>`;
      entry.querySelector('button').onclick=()=>showReport(item.report,true);
      entry.querySelector('button:last-child').onclick=async()=>{
        if(!confirm('Delete this saved report?'))return;
        try{
          await api('reports/'+item.id,'DELETE');
          saved=false;
          if(box.isConnected)historyView();
        }catch{alert('Could not delete. Reopen saved reports and retry.')}
      };
      box.append(entry);
    });
  }catch{box.textContent='Could not load saved reports. Check the server.'}
  window.scrollTo(0,0);
}
document.querySelector('#historyBtn').onclick=historyView;
document.querySelector('#reset').onclick=()=>{answers.forEach(a=>a.clear());go(0)};
render();
