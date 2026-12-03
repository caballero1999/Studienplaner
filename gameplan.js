/* Reiter "Gameplan": Lernplan von heute bis zum Tag der ersten Prüfung.
   Prüfungstermine, Themen, Aufgaben und Übungstermine kommen live aus den gespeicherten Daten.
   Hier steht nur das Gerüst: welche Module noch Übung haben, Wochenschwerpunkte und Lernblöcke (je ca. 2 h).
   Erledigte Blöcke speichert die App im Dokument gameplan/progress auf dem Gerät. */
(function(){
"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const pd=s=>{const [y,m,d]=String(s).split("-").map(Number);return new Date(y,(m||1)-1,d||1)};
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date());
const dUntil=s=>Math.round((pd(s)-pd(today()))/864e5);
const WD=["So","Mo","Di","Mi","Do","Fr","Sa"], WDL=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
const fmt=s=>{const d=pd(s);return WD[d.getDay()]+" "+String(d.getDate()).padStart(2,"0")+"."+String(d.getMonth()+1).padStart(2,"0")+"."};
const isoWeek=s=>{const d=pd(s);d.setDate(d.getDate()+3-((d.getDay()+6)%7));const w1=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-w1)/864e5-3+((w1.getDay()+6)%7))/7)};

/* ---------- Gerüst ---------- */
const SHORT={rt:"RT",se2:"SE2",oop:"OOP",ds2:"DS2",es1:"ES1",mathe3:"Mathe 3",syt:"Systemtheorie",dst:"DST",ezs:"EZS"};
/* Übung offen: Frist = Annahme (nicht aus Moodle), Ziel = eigener Termin mit Puffer */
const UEB={
  ds2:{was:"Labor (Prüfungsvorleistung für die Klausur)",frist:"2027-01-11",txt:"Annahme: Labor muss am letzten regulären Labortermin vor dem Prüfungszeitraum (Mo 11.01., gerade Woche) abgenommen sein. Notfall-Puffer: Mo 25.01."},
  se2:{was:"Projekt in der Übung",frist:"2027-01-14",txt:"Annahme: Abnahme am letzten Übungstermin vor der Klausur (Do 14.01., gerade Woche). Do 28.01. ist Klausurtag und fällt als Puffer aus."},
  rt:{was:"Übungsaufgaben / Testate",frist:"2027-01-21",txt:"Annahme: letzte Abgabe in der Übung am Do 21.01., eine Woche vor der Klausur."},
  oop:{was:"Übungsaufgaben / Testate",frist:"2027-01-22",txt:"Annahme: letzte Abgabe in der Übung am Fr 22.01."}
};
const LERN=["rt","ezs","syt","es1","mathe3","dst"]; /* nur lernen (+ RT nach der Übung) */
const ALL=["rt","se2","ezs","syt","es1","mathe3","dst","oop","ds2"];
/* freie Tage (Weihnachten, Silvester, Neujahr) */
const OFF={"2026-12-24":"Heiligabend","2026-12-25":"1. Weihnachtstag","2026-12-26":"2. Weihnachtstag","2026-12-31":"Silvester","2027-01-01":"Neujahr"};
const BREAK=["2026-12-21","2027-01-03"]; /* Annahme: vorlesungsfreie Zeit */
/* Blöcke pro Wochentag (So..Sa). Vorlesungszeit: Di und Wochenende sind die Lerntage. */
const CAP_LEC=[2,1,3,1,1,1,3], CAP_BRK=[2,3,3,3,3,3,3], CAP_END=[4,4,4,4,0,0,0];
/* u:xx = Übungsarbeit, orga = Orga-Block, sonst Lernblock */
const WEEKS=[
 {from:"2026-12-03",to:"2026-12-06",t:"Kickoff",mode:"lernen",
  f:"Überblick schaffen: in Moodle alle offenen Übungsaufgaben und echten Fristen nachsehen und als Termine eintragen. Übungen anwerfen, ES1 und DST früh starten.",
  b:["orga","u:oop","u:rt","u:ds2","u:se2","es1","dst"]},
 {from:"2026-12-07",to:"2026-12-13",t:"Übungen ins Rollen bringen",mode:"lernen",
  f:"Gerade Woche: DS2-Labor (Mo) und SE2-Übung (Do). Lernen: Grundlagen ES1 und DST, RT parallel zur Übung.",
  b:["u:ds2","u:se2","u:se2","u:rt","u:oop","es1","dst","rt","es1","syt","mathe3","ezs"]},
 {from:"2026-12-14",to:"2026-12-20",t:"Laplace-Woche",mode:"lernen",
  f:"RT, Systemtheorie und Mathe 3 teilen sich Laplace und Übertragungsfunktion: zusammen lernen spart Zeit.",
  b:["u:se2","u:rt","u:oop","u:ds2","rt","syt","mathe3","es1","dst","ezs","es1","rt"]},
 {from:"2026-12-21",to:"2026-12-27",t:"Weihnachten: Rückstand aufholen",mode:"lernen",
  f:"Keine Vorlesungen: großes Stück SE2-Projekt und DS2-Labor schaffen, dann ES1 und DST vertiefen. 24.–26.12. frei.",
  b:["u:se2","u:se2","u:ds2","es1","dst","es1","dst","syt","mathe3","u:oop","rt"]},
 {from:"2026-12-28",to:"2027-01-03",t:"Zwischen den Jahren",mode:"vertiefen",
  f:"Systemtheorie, Mathe 3 und EZS durcharbeiten, RT-Übung nachziehen. Silvester und Neujahr frei.",
  b:["u:se2","u:ds2","u:rt","syt","syt","mathe3","mathe3","ezs","ezs","es1","dst","rt","rt","u:oop"]},
 {from:"2027-01-04",to:"2027-01-10",t:"Labor und Projekt fertig machen",mode:"vertiefen",
  f:"DS2-Labor muss bis Mo 11.01. stehen, SE2-Projekt bis Do 14.01. Daneben Aufgaben rechnen in RT, EZS, ES1.",
  b:["u:ds2","u:ds2","u:se2","u:se2","u:rt","u:oop","rt","ezs","es1","syt","mathe3","dst"]},
 {from:"2027-01-11",to:"2027-01-17",t:"Abnahmen",mode:"vertiefen",
  f:"Mo DS2-Labor abnehmen lassen, Do SE2-Projekt abgeben. Ab jetzt Altklausuren: zuerst RT und EZS.",
  b:["u:se2","u:rt","u:oop","rt","rt","ezs","es1","es1","syt","mathe3","dst","se2"]},
 {from:"2027-01-18",to:"2027-01-24",t:"Letzte Abgaben, Altklausuren",mode:"altk",
  f:"Letzte RT-Abgabe (Do) und OOP-Abgabe (Fr). Danach sind alle Übungen durch. Altklausuren unter Zeitdruck.",
  b:["u:rt","u:oop","rt","rt","ezs","ezs","es1","syt","mathe3","dst","se2","es1"]},
 {from:"2027-01-25",to:"2027-01-28",t:"Endspurt",mode:"altk",
  f:"Nur noch RT, SE2 und EZS. Mi Generalprobe RT unter echten Bedingungen, abends früh schlafen.",
  b:["rt","rt","se2","ezs","rt","se2","syt","es1","rt","se2","ezs","rt"]}
];
const MODE={lernen:"Thema erarbeiten",vertiefen:"Aufgaben rechnen",altk:"Altklausur + Lücken"};

/* ---------- Fortschritt ---------- */
const P={done:{},open:{}};
function hook(){
  if(!window.LocalDB)return;
  window.LocalDB.ready.then(()=>window.LocalDB.doc("gameplan/progress").onSnapshot(s=>{P.done=(s.exists&&s.data().done)||{};if(document.body&&document.body.dataset.view==="gameplan"&&window.render)window.render()}));
}
function setDone(id,on){
  if(on)P.done[id]=1;else delete P.done[id];
  window.LocalDB&&window.LocalDB.doc("gameplan/progress").set({done:P.done});
}
hook();

/* Styles */
const st=document.createElement("style");st.id="gp-css";st.textContent=`
.gp-x,.gp-mini{display:flex;gap:18px;align-items:center}
.gp-mini{text-decoration:none;color:inherit}
.gp-mini .gp-go{margin-left:auto;font-size:1.6rem;color:var(--muted)}
.gp-xn{display:flex;flex-direction:column;align-items:center;min-width:76px}
.gp-xn b{font-size:2.4rem;line-height:1;color:var(--accent);font-variant-numeric:tabular-nums}
.gp-xn span{font-size:.72rem;color:var(--muted);text-align:center}
.gp-x>div:last-child{flex:1;min-width:0}
.gp-xt{font-weight:600;font-size:1.15rem;margin-top:2px}
.gp-b{display:flex;gap:10px;align-items:flex-start;padding:7px 0 7px 10px;border-left:3px solid var(--info);margin:4px 0}
.gp-b.gp-u{border-left-color:var(--warn)} .gp-b.gp-o{border-left-color:var(--muted)}
.gp-b input{margin-top:4px;accent-color:var(--accent);flex-shrink:0}
.gp-b label{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;color:var(--ink);cursor:pointer}
.gp-b.done label{opacity:.5;text-decoration:line-through}
.gp-tag{font-size:.74rem;color:var(--muted);font-family:var(--f-mono)}
.gp-t{font-size:.94rem}
.gp-open{background:none;border:0;color:var(--muted);font-size:1.3rem;cursor:pointer;padding:0 6px}
.gp-f{font-size:.86rem;padding:3px 0 3px 10px;border-left:3px dotted var(--line);margin:2px 0}
.gp-f-klausur{border-left:3px solid var(--bad);color:var(--bad);font-weight:600}
.gp-f-frist{border-left-color:var(--warn);color:var(--warn)} .gp-f-frei{color:var(--ok)}
.gp-cards{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.gp-card{border:1px solid var(--line);border-radius:8px;padding:12px;min-width:0}
.gp-ch{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.gp-name{background:none;border:0;padding:0;font:inherit;font-weight:600;color:var(--ink);cursor:pointer;text-align:left}
.gp-meta{display:flex;flex-direction:column;gap:2px;font-size:.84rem;color:var(--muted);margin-top:6px}
.gp-wh{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;width:100%;background:none;border:0;padding:0;font:inherit;color:inherit;text-align:left;cursor:pointer}
.gp-wh .eyebrow{flex-basis:100%}
.gp-wt{font-weight:600;font-size:1.05rem;flex:1}
.gp-wn{color:var(--muted);font-size:.85rem}
.gp-wh::after{content:"▾";color:var(--muted)} .gp-wh[aria-expanded="true"]::after{content:"▴"}
.gp-week.cur{border-color:var(--accent)} .gp-week.past{opacity:.75}
.gp-mix{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}
.gp-days{display:grid;gap:10px;margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.gp-day{border-top:1px solid var(--line);padding-top:8px;min-width:0}
.gp-day.today{border-top:2px solid var(--accent)}
.gp-dh{font-weight:600;font-size:.88rem;margin-bottom:2px}
@media (max-width:520px){.gp-xn b{font-size:2rem}.gp-xn{min-width:60px}}
`;document.head.appendChild(st);

/* ---------- Daten ---------- */
const S=()=>window.SP_STATE||{mods:[],events:[],sched:null};
const mod=id=>S().mods.find(m=>m.id===id);
const nm=id=>SHORT[id]||(mod(id)||{}).name||id;
function examOf(id){
  const t=today();
  return S().events.filter(e=>e.type==="Klausur"&&e.moduleId===id&&e.date>=t).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")))[0]||null;
}
function exams(){return ALL.map(id=>({id,e:examOf(id)})).filter(x=>x.e&&!/kein Termin/i.test(x.e.notes||"")).sort((a,b)=>(a.e.date+(a.e.time||"")).localeCompare(b.e.date+(b.e.time||"")))}
const t0=e=>String(e.time||"").split(/[–-]/)[0];
const inBreak=s=>s>=BREAK[0]&&s<=BREAK[1];

/* Plan aufbauen: Blöcke in Reihenfolge auf die Tage der Woche verteilen */
function build(){
  const days={};
  WEEKS.forEach((w,wi)=>{
    const list=[];
    for(let d=w.from;d<=w.to;d=add(d,1)){
      const wd=pd(d).getDay();
      let cap=OFF[d]?0:(wi===WEEKS.length-1?CAP_END[wd]:inBreak(d)?CAP_BRK[wd]:CAP_LEC[wd]);
      list.push({d,cap,wi});
      days[d]={d,wi,blocks:[],fix:[]};
    }
    const q=w.b.slice();let i=0,guard=0;
    /* runde für runde: jeder Tag bekommt nacheinander einen Block, bis voll */
    while(q.length&&guard++<200){
      const slot=list.filter(x=>days[x.d].blocks.length<x.cap);
      if(!slot.length){days[list[list.length-1].d].blocks.push(...q.splice(0));break}
      for(const x of slot){if(!q.length)break;days[x.d].blocks.push(q.shift())}
      i++;
    }
  });
  /* Themen der Reihe nach vergeben: offene zuerst, danach Wiederholung */
  const ptr={};
  Object.keys(days).sort().forEach(d=>{
    const w=WEEKS[days[d].wi];
    days[d].blocks=days[d].blocks.map((b,k)=>{
      const id=d+"#"+k+"#"+b;
      if(b==="orga")return {id,kind:"orga",m:"",t:"Orga: Moodle-Fristen aller 4 Übungen eintragen, SE2-Klausuranmeldung in Polli prüfen, DS2-Klausurtermin erfragen"};
      if(b.startsWith("u:")){
        const m=b.slice(2),md=mod(m)||{},tk=(md.tasks||[]).filter(x=>!x.done);
        const n=ptr[b]=(ptr[b]||0);ptr[b]++;
        const t=tk.length?tk[n%tk.length].t:(UEB[m]?UEB[m].was+" bearbeiten":"Übung bearbeiten");
        return {id,kind:"uebung",m,t};
      }
      const md=mod(b)||{},tp=(md.topics||[]).filter(x=>!x.done).concat((md.topics||[]).filter(x=>x.done));
      const n=ptr[b]=(ptr[b]||0);ptr[b]++;
      const topic=tp.length?tp[n%tp.length].t:"Vorlesungsfolien durcharbeiten";
      const mode=b==="se2"&&w.mode==="lernen"?"vertiefen":w.mode;
      return {id,kind:"lernen",m:b,t:topic,mode};
    });
  });
  /* feste Termine: Übungen aus dem Stundenplan, Fristen, Klausuren */
  const sc=S().sched, slots=(sc&&sc.slots)||[];
  Object.keys(days).forEach(d=>{
    if(OFF[d]){days[d].fix.push({k:"frei",t:OFF[d]});return}
    const wd=pd(d).getDay(), even=isoWeek(d)%2===0;
    if(!inBreak(d)&&(!sc||d<=sc.lectureEnd))slots.forEach(s=>{
      if(s.day!==wd||!UEB[s.moduleId]||!/Ü/.test(s.kind||""))return;
      if(s.rhythm==="gerade"&&!even||s.rhythm==="ungerade"&&even)return;
      days[d].fix.push({k:"uebung",m:s.moduleId,t:s.start+" "+nm(s.moduleId)+"-Übung"+(s.room?" · "+s.room:"")});
    });
    Object.entries(UEB).forEach(([m,u])=>{if(u.frist===d)days[d].fix.push({k:"frist",m,t:"Ziel: "+nm(m)+" "+u.was.split(" (")[0]+" fertig",ann:1})});
    S().events.forEach(e=>{if(e.type==="Klausur"&&e.date===d&&ALL.includes(e.moduleId))days[d].fix.push({k:"klausur",m:e.moduleId,t:t0(e)+" Klausur "+nm(e.moduleId)})});
  });
  return days;
}

/* ---------- Ansicht ---------- */
function blockLi(b,showDay){
  const on=!!P.done[b.id], cls=b.kind==="uebung"?"gp-u":b.kind==="orga"?"gp-o":"gp-l";
  const lab=b.kind==="uebung"?"Übung":b.kind==="orga"?"Orga":MODE[b.mode];
  return `<li class="gp-b ${cls}${on?" done":""}"><input type="checkbox" id="gp-${esc(b.id)}" data-gpb="${esc(b.id)}"${on?" checked":""}>
    <label for="gp-${esc(b.id)}"><span class="gp-tag">${b.m?`<b>${esc(nm(b.m))}</b> · `:""}${esc(lab)}${showDay?` · ${esc(fmt(showDay))}`:""}</span><span class="gp-t">${esc(b.t)}</span></label>
    ${b.m?`<button class="gp-open" data-open="${esc(b.m)}" aria-label="${esc(nm(b.m))} öffnen">›</button>`:""}</li>`;
}
function fixLi(f){return `<li class="gp-f gp-f-${f.k}">${esc(f.t)}${f.ann?` <span class="ann">Annahme</span>`:""}</li>`}

window.vGameplan=function(){
  const days=build(), t=today(), keys=Object.keys(days).sort();
  const ex=exams(), first=ex[0];
  const dayX=first?first.e.date:WEEKS[WEEKS.length-1].to;
  const xs=ex.filter(x=>x.e.date===dayX);
  const left=dUntil(dayX);
  const all=keys.flatMap(d=>days[d].blocks.map(b=>Object.assign({d},b)));
  const doneN=all.filter(b=>P.done[b.id]).length;
  const td=days[t];
  const missed=all.filter(b=>b.d<t&&b.d>=add(t,-10)&&!P.done[b.id]);
  /* Hinweise aus den Daten */
  const warn=[];
  ALL.forEach(id=>{const e=examOf(id);if(!e)return;
    if(/zurückgetreten|neu anmelden/i.test(e.notes||""))warn.push(`<b>${esc(nm(id))}:</b> Klausur am ${esc(fmt(e.date))} steht in Polli auf „zurückgetreten“. Neu anmelden, wenn du sie mitschreiben willst. Der Plan rechnet mit ihr.`);
    if(/kein Termin/i.test(e.notes||""))warn.push(`<b>${esc(nm(id))}:</b> Kein Klausurtermin im Prüfungsplan. Beim Prof nachfragen. Bis dahin hat das Labor Vorrang.`)});
  const risk=id=>{const e=examOf(id);const m=e&&/(\d)\. Versuch/.exec(e.notes||"");return m?`<span class="pill ${m[1]==="3"?"s-nb":"s-offen"}">${m[1]}. Versuch</span>`:""};

  /* Übungen */
  const uebCards=Object.entries(UEB).map(([id,u])=>{
    const md=mod(id)||{},tk=md.tasks||[],open=tk.filter(x=>!x.done),e=examOf(id);
    const next=keys.find(d=>d>=t&&days[d].fix.some(f=>f.k==="uebung"&&f.m===id));
    const left=dUntil(u.frist);
    return `<li class="gp-card"><div class="gp-ch"><button class="gp-name" data-open="${esc(id)}">${esc(md.name||id)}</button>${risk(id)}</div>
      <div class="gp-meta"><span>${esc(u.was)}</span>${next?`<span>Nächster Übungstermin ${esc(fmt(next))}</span>`:""}<span>Ziel fertig: <b>${esc(fmt(u.frist))}</b> (${left>=0?"in "+left+" Tagen":"vorbei"}) <span class="ann">Annahme</span></span>${e?`<span>${/kein Termin/i.test(e.notes||"")?"Klausurtermin offen":"Klausur "+esc(fmt(e.date))}</span>`:""}</div>
      ${open.length?`<ul class="clean">${open.map(k=>`<li class="task"><input type="checkbox" id="gpt-${esc(id)}-${esc(k.id)}" data-gptm="${esc(id)}" data-gptk="${esc(k.id)}"><label for="gpt-${esc(id)}-${esc(k.id)}" style="display:inline;color:var(--ink);font-size:.92rem">${esc(k.t)}</label></li>`).join("")}</ul>`:`<p class="muted" style="margin:6px 0 0;font-size:.88rem">Keine offenen Aufgaben eingetragen. Trag im Modul ein, was laut Moodle noch fehlt.</p>`}
      <p class="ann" style="margin:6px 0 0">${esc(u.txt)}</p></li>`}).join("");

  /* Nur lernen */
  const lernCards=LERN.filter(id=>!UEB[id]).concat(["rt","se2","oop","ds2"]).map(id=>{
    const md=mod(id)||{},tp=md.topics||[],dn=tp.filter(x=>x.done).length,e=examOf(id);
    const bl=all.filter(b=>b.m===id&&b.kind==="lernen"),bd=bl.filter(b=>P.done[b.id]).length;
    const pct=tp.length?Math.round(dn/tp.length*100):0;
    return `<li class="gp-card${UEB[id]?" gp-later":""}"><div class="gp-ch"><button class="gp-name" data-open="${esc(id)}">${esc(md.name||id)}</button>${risk(id)}${UEB[id]?`<span class="pill s-läuft">nach der Übung</span>`:""}</div>
      <div class="gp-meta">${e&&!/kein Termin/i.test(e.notes||"")?`<span>Klausur <b>${esc(fmt(e.date))}</b> ${esc(t0(e))} · in ${dUntil(e.date)} Tagen</span>`:`<span>Klausurtermin offen</span>`}<span>Themen ${dn}/${tp.length}</span><span>Lernblöcke bis Tag X ${bd}/${bl.length}</span></div>
      <div class="progress" style="height:6px;margin:8px 0 0"><span style="width:${pct}%;background:var(--ok)"></span></div></li>`}).join("");

  /* Wochen */
  const wk=WEEKS.map((w,wi)=>{
    const ds=keys.filter(d=>days[d].wi===wi);
    const bl=ds.flatMap(d=>days[d].blocks),bd=bl.filter(b=>P.done[b.id]).length;
    const cur=t>=w.from&&t<=w.to, past=t>w.to;
    const open=P.open[wi]!==undefined?P.open[wi]:cur;
    const cnt={};bl.forEach(b=>{const k=b.kind==="uebung"?"Ü "+nm(b.m):b.m?nm(b.m):"Orga";cnt[k]=(cnt[k]||0)+1});
    return `<section class="panel gp-week${cur?" cur":""}${past?" past":""}">
      <button class="gp-wh" data-gpw="${wi}" aria-expanded="${open}"><span class="eyebrow">${esc(fmt(w.from))} – ${esc(fmt(w.to))}${cur?" · diese Woche":""}</span><span class="gp-wt">${esc(w.t)}</span><span class="gp-wn mono">${bd}/${bl.length}</span></button>
      <p class="muted" style="margin:6px 0 0;font-size:.9rem">${esc(w.f)}</p>
      <div class="gp-mix">${Object.entries(cnt).map(([k,n])=>`<span class="pill ${k.startsWith("Ü ")?"s-offen":"s-läuft"}">${esc(k)} ×${n}</span>`).join("")}</div>
      ${open?`<div class="gp-days">${ds.map(d=>{const x=days[d];return `<div class="gp-day${d===t?" today":""}${d<t?" past":""}"><div class="gp-dh">${esc(WDL[pd(d).getDay()])}, ${esc(fmt(d).slice(3))}${d===t?" · heute":""}</div>
        ${x.fix.length?`<ul class="clean">${x.fix.map(fixLi).join("")}</ul>`:""}
        ${x.blocks.length?`<ul class="clean">${x.blocks.map(b=>blockLi(b)).join("")}</ul>`:x.fix.some(f=>f.k==="frei")?"":`<p class="muted" style="margin:2px 0;font-size:.85rem">Kein Lernblock: Vorlesungen und Übungen.</p>`}</div>`}).join("")}</div>`:""}
    </section>`}).join("");

  /* nach Tag X */
  const after=ex.filter(x=>x.e.date>dayX);
  const ausblick=after.map((x,i)=>{const prev=i?after[i-1].e.date:dayX;const gap=Math.round((pd(x.e.date)-pd(prev))/864e5);
    return `<li class="gp-f"><b>${esc(fmt(x.e.date))} ${esc(t0(x.e))}</b> ${esc(nm(x.id))} ${risk(x.id)} <span class="muted">· ${gap===0?"am selben Tag, Lerntage oben geteilt":gap===1?"direkt am Folgetag: nur kurz wiederholen":(gap-1)+" Lerntag"+(gap-1===1?"":"e")+" davor nur für "+esc(after.filter(y=>y.e.date===x.e.date).map(y=>nm(y.id)).join(" + "))}</span></li>`}).join("");

  return `<div class="stack gp">
  <div><div class="eyebrow">Bis zum Tag der ersten Prüfung</div><h1>Gameplan</h1>
    <p class="lead">Übungen zuerst, Lernen nach Prüfungsreihenfolge. Ein Block ≈ 2 Stunden. Hak ab, was du geschafft hast.</p></div>
  <section class="panel gp-x">
    <div class="gp-xn"><b class="mono">${left>0?left:left===0?"HEUTE":"–"}</b><span>${left>0?"Tage bis Tag X":left===0?"ist Tag X":"Tag X ist vorbei"}</span></div>
    <div><div class="eyebrow">Tag X · ${esc(fmt(dayX))}</div>
      <div class="gp-xt">${xs.map(x=>`${esc(t0(x.e))} ${esc(nm(x.id))}`).join(" · ")||"–"}</div>
      <div class="progress" style="margin:10px 0 4px"><span style="width:${all.length?(doneN/all.length*100).toFixed(1):0}%;background:var(--accent)"></span></div>
      <div class="muted" style="font-size:.85rem">${doneN} von ${all.length} Blöcken erledigt</div></div>
  </section>
  ${warn.length?`<div class="notice">${warn.join("<br>")}</div>`:""}
  <section class="panel"><h2>Heute${td?` · ${esc(fmt(t))}`:""}</h2>
    ${td?`${td.fix.length?`<ul class="clean">${td.fix.map(fixLi).join("")}</ul>`:""}${td.blocks.length?`<ul class="clean">${td.blocks.map(b=>blockLi(b)).join("")}</ul>`:`<p class="muted">Heute kein Lernblock geplant.</p>`}`:`<p class="muted">${t<keys[0]?"Der Plan startet am "+esc(fmt(keys[0]))+".":"Der Plan bis Tag X ist abgeschlossen."}</p>`}
    ${missed.length?`<h3 style="margin:14px 0 4px;font-size:.95rem">Offen aus den letzten Tagen <span class="muted mono">${missed.length}</span></h3><ul class="clean">${missed.map(b=>blockLi(b,b.d)).join("")}</ul>`:""}
  </section>
  <section class="panel"><h2>Übungen: was noch zu tun ist</h2><ul class="clean gp-cards">${uebCards}</ul></section>
  <section class="panel"><h2>Klausuren: Lernstand</h2><ul class="clean gp-cards">${lernCards}</ul></section>
  <h2 style="margin:4px 0 -8px">Woche für Woche</h2>
  ${wk}
  ${after.length?`<section class="panel"><h2>Nach Tag X</h2><ul class="clean">${ausblick}</ul></section>`:""}
  <p class="ann">Annahmen: Übungsfristen geschätzt (stehen nicht in Polli), vorlesungsfrei ${esc(fmt(BREAK[0]))}–${esc(fmt(BREAK[1]))}, ca. 12 Blöcke (24 h) Lernzeit pro Woche neben den Vorlesungen. Themen kommen aus deinen Modulen: hakst du dort ein Thema ab, rücken die nächsten nach.</p>
  </div>`;
};

window.vGameplanMini=function(){
  const days=build(),t=today(),ex=exams(),first=ex[0];if(!first)return "";
  const td=days[t],bl=td?td.blocks:[],dn=bl.filter(b=>P.done[b.id]).length,left=dUntil(first.e.date);
  if(left<0)return "";
  return `<a class="panel gp-mini" href="#gameplan"><div class="gp-xn"><b class="mono">${left||"HEUTE"}</b><span>${left?"Tage bis Tag X":"Tag X"}</span></div>
    <div style="min-width:0"><div class="eyebrow">Gameplan · Tag X ${esc(fmt(first.e.date))} · ${esc(nm(first.id))}</div>
    <div class="gp-xt" style="font-size:1rem">${bl.length?`Heute ${dn}/${bl.length} Blöcke: ${esc(bl.map(b=>(b.kind==="uebung"?"Ü ":"")+(b.m?nm(b.m):"Orga")).join(", "))}`:"Heute kein Lernblock geplant"}</div></div><span class="gp-go">›</span></a>`;
};

document.addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.gpb){setDone(t.dataset.gpb,t.checked);window.render&&window.render();return}
  if(t.dataset&&t.dataset.gptm){const m=mod(t.dataset.gptm);if(!m||!window.SP_saveMod)return;
    window.SP_saveMod(m.id,{tasks:(m.tasks||[]).map(k=>k.id===t.dataset.gptk?Object.assign({},k,{done:t.checked}):k)})}
});
document.addEventListener("click",e=>{
  const w=e.target.closest("[data-gpw]");if(!w)return;
  const wi=+w.dataset.gpw;P.open[wi]=w.getAttribute("aria-expanded")!=="true";window.render&&window.render();
});
window.SPGameplan={build,WEEKS,UEB,P};
})();
