
const sales=['Brian','Bobby','Steven','John','Maddy'];
let currentSection='Dashboard';
const sections=['Dashboard','Leads','Lead Import','Weekly Booking','Schedule','Production','Venues','Sales Team','Labor','Vendor Bills','Financials','Overhead','Reports','Search','AI Insights','Backup'];
const blank={leads:[],bookings:[],events:[],prod:[],photos:[],venues:[],labor:[],bills:[],fin:[],over:[]};
let data={}; Object.keys(blank).forEach(k=>data[k]=JSON.parse(localStorage.getItem('dsp_'+k)||'[]'));
let laborMode='weekly', importPreview=[];
const money=n=>'$'+(Number(n||0)).toLocaleString(undefined,{maximumFractionDigits:0}); const pct=n=>(Number(n||0)).toFixed(1)+'%';
function save(k){
  try{
    localStorage.setItem('dsp_'+k,JSON.stringify(data[k]));
    return true;
  }catch(err){
    if(k!=='photos'){
      try{
        localStorage.removeItem('dsp_photos');
        data.photos=[];
        localStorage.setItem('dsp_'+k,JSON.stringify(data[k]));
        alert('DSP COMMAND storage was full, likely from saved photos. Local production photos were cleared so your records can save. Export backups often.');
        return true;
      }catch(err2){
        alert('Save failed because this device/browser storage is full. Export a backup, delete large photos, then try again.');
        return false;
      }
    }
    alert('Photo save failed because device/browser storage is full. Save fewer/smaller photos or use backup storage.');
    return false;
  }
}
function nav(){document.getElementById('nav').innerHTML=sections.map(s=>`<button onclick="show('${s}')" id="nav_${s}">${s}</button>`).join(''); populateSalesSelects(); show('Dashboard');}
function show(s){currentSection=s;document.querySelectorAll('.section').forEach(x=>x.classList.remove('active'));document.getElementById(s).classList.add('active');document.querySelectorAll('.nav button').forEach(b=>b.classList.remove('active'));let nb=document.getElementById('nav_'+s); if(nb) nb.classList.add('active');document.getElementById('title').textContent=s;if(s==='Reports')renderReports(); if(s==='Schedule'){renderAll(); renderCalendar();}}
function populateSalesSelects(){['globalSalesFilter','searchSalesFilter','importSales','calendarSalesFilter'].forEach(id=>{const el=document.getElementById(id); if(el){let first=el.querySelector('option')?.outerHTML||'<option value="">All Salespeople</option>'; el.innerHTML=first+sales.map(s=>`<option>${s}</option>`).join('')}}); document.getElementById('quickSales').innerHTML='<b class="small">Quick salesperson search:</b> '+sales.map(s=>`<button class="secondary" onclick="searchSalesperson('${s}')">${s}</button>`).join('');}
function fieldHTML(f){let opts=f.options?f.options.map(o=>`<option>${o}</option>`).join(''):'';return `<div><label>${f.label}</label>${f.type==='textarea'?`<textarea name="${f.name}"></textarea>`:f.type==='select'?`<select name="${f.name}">${opts}</select>`:`<input name="${f.name}" type="${f.type||'text'}" ${f.step?`step="${f.step}"`:''}>`}</div>`}
function makeForm(id,fields,store,extra={}){document.getElementById(id).innerHTML=fields.map(fieldHTML).join('')+`<div><button class="primary" type="submit">Save</button><span class="small" id="${id}_msg" style="margin-left:10px"></span></div>`;document.getElementById(id).onsubmit=e=>{e.preventDefault();let o={id:Date.now()};new FormData(e.target).forEach((v,k)=>o[k]=v); if(extra.beforeSave) extra.beforeSave(o); data[store].push(o); if(save(store)){ e.target.reset(); renderAll(); let msg=document.getElementById(id+'_msg'); if(msg){msg.textContent='Saved ✓'; setTimeout(()=>msg.textContent='',2500);} alert('Saved.'); } else { data[store].pop(); }};}
function initForms(){
makeForm('leadForm',[{label:'Client / Bride & Groom',name:'client'},{label:'Phone',name:'phone'},{label:'Email',name:'email'},{label:'Wedding Date',name:'weddingDate',type:'date'},{label:'Venue',name:'venue'},{label:'Lead Source / Recommended Account',name:'source'},{label:'Venue Salesperson',name:'venueSales'},{label:'DSP Salesperson',name:'salesperson',type:'select',options:sales},{label:'Appointment Date',name:'apptDate',type:'date'},{label:'Appointment Type',name:'apptType',type:'select',options:['Virtual','In Person']},{label:'Visited Location',name:'location',type:'select',options:['Valley Stream','Huntington','Livingston NJ','Virtual']},{label:'Estimate Given',name:'estimate',type:'number'},{label:'Status',name:'status',type:'select',options:['New Lead','Appointment Scheduled','Consultation Completed','Estimate Sent','Booked','Lost','Cancelled']},{label:'Notes',name:'notes',type:'textarea'}],'leads');
makeForm('bookingForm',[{label:'Week Of',name:'weekOf',type:'date'},{label:'Booking Date',name:'date',type:'date'},{label:'Salesperson',name:'salesperson',type:'select',options:sales},{label:'Client',name:'client'},{label:'Venue',name:'venue'},{label:'Contract Amount',name:'amount',type:'number'},{label:'Commission %',name:'commissionPct',type:'number'},{label:'Appointment Location',name:'location',type:'select',options:['Valley Stream','Huntington','Livingston NJ','Virtual']},{label:'Notes',name:'notes',type:'textarea'}],'bookings');
makeForm('eventForm',[{label:'Event Date',name:'date',type:'date'},{label:'Client',name:'client'},{label:'Venue',name:'venue'},{label:'Salesperson',name:'salesperson',type:'select',options:sales},{label:'Access Time',name:'access',type:'time'},{label:'Setup Start',name:'setup',type:'time'},{label:'Photo Time',name:'photo',type:'time'},{label:'Ceremony Time',name:'ceremony',type:'time'},{label:'Cocktail Hour',name:'cocktail',type:'time'},{label:'Reception Start',name:'reception',type:'time'},{label:'Strip Time',name:'strip',type:'time'},{label:'Exit Deadline',name:'exit',type:'time'},{label:'Lead Installer',name:'leadInstaller'},{label:'Crew',name:'crew'},{label:'Truck / Van',name:'truck'},{label:'Notes / Venue Logistics',name:'notes',type:'textarea'}],'events');
makeForm('prodForm',[{label:'Event Date',name:'date',type:'date'},{label:'Client',name:'client'},{label:'Venue',name:'venue'},{label:'Designer',name:'designer'},{label:'Flower Worksheet',name:'flowers',type:'textarea'},{label:'Equipment Worksheet',name:'equipment',type:'textarea'},{label:'Personal Flowers',name:'personal',type:'textarea'},{label:'Centerpiece Notes',name:'centerpiece',type:'textarea'},{label:'Key Design Items',name:'designItems',type:'textarea'},{label:'Status',name:'status',type:'select',options:['Not Started','In Production','Complete','Loaded','Delivered','Returned']}],'prod');
makeForm('venueForm',[{label:'Venue / Recommended Account',name:'venue'},{label:'Location',name:'location'},{label:'Sales Contact Name',name:'contact'},{label:'Contact Title',name:'title'},{label:'Email',name:'email'},{label:'Phone / Cell',name:'phone'},{label:'Commission %',name:'commission',type:'number'},{label:'DSP Relationship Owner',name:'salesperson',type:'select',options:sales},{label:'Last Visit',name:'lastVisit',type:'date'},{label:'Notes',name:'notes',type:'textarea'}],'venues');
renderLaborForm();
makeForm('billForm',[{label:'Bill Date',name:'date',type:'date'},{label:'Vendor',name:'vendor'},{label:'Category',name:'category',type:'select',options:['Fresh Flowers','Silk Flowers','Greenery','Floral Supplies','Equipment','Rentals','Labor Vendor','Transportation','Misc COGS']},{label:'Amount',name:'amount',type:'number'},{label:'Month Applied',name:'month',type:'month'},{label:'Event / Client Optional',name:'event'},{label:'Invoice #',name:'invoice'},{label:'Notes',name:'notes',type:'textarea'}],'bills',{beforeSave:o=>{let f=document.getElementById('billFile').files[0]; if(f){o.fileName=f.name;o.fileType=f.type;o.fileSize=f.size} document.getElementById('billFile').value='';}});
makeForm('finForm',[{label:'Month',name:'month',type:'month'},{label:'Wedding Revenue',name:'revenue',type:'number'},{label:'Rental / Upgrade Revenue',name:'rental',type:'number'},{label:'Flower Cost Manual',name:'flower',type:'number'},{label:'Labor Manual',name:'labor',type:'number'},{label:'Trucking / Delivery',name:'trucking',type:'number'},{label:'Misc Direct Costs',name:'misc',type:'number'},{label:'Notes',name:'notes',type:'textarea'}],'fin');
makeForm('overForm',[{label:'Month',name:'month',type:'month'},{label:'Rents',name:'rent',type:'number'},{label:'Utilities: Electric/Gas/Water',name:'utilities',type:'number'},{label:'Phone / Internet',name:'phoneInternet',type:'number'},{label:'Insurance',name:'insurance',type:'number'},{label:'Health Insurance / Benefits',name:'health',type:'number'},{label:'Gas / Vehicles',name:'vehicles',type:'number'},{label:'Accounting / Legal / Payroll',name:'professional',type:'number'},{label:'Software / Technology',name:'software',type:'number'},{label:'Marketing',name:'marketing',type:'number'},{label:'Other Overhead',name:'other',type:'number'},{label:'Notes',name:'notes',type:'textarea'}],'over');
const y=new Date().getFullYear(); document.getElementById('reportYear').value=y; document.getElementById('reportMonth').value=new Date().toISOString().slice(0,7);
}
function renderLaborForm(){document.getElementById('laborWeeklyTab').classList.toggle('active',laborMode==='weekly');document.getElementById('laborMonthlyTab').classList.toggle('active',laborMode==='monthly');document.getElementById('laborTitle').textContent=(laborMode==='weekly'?'Weekly':'Monthly')+' Labor Entry'; const fields=laborMode==='weekly'?[{label:'Week Of',name:'period',type:'date'},{label:'Install Labor',name:'install',type:'number'},{label:'Breakdown Labor',name:'breakdown',type:'number'},{label:'Drivers',name:'drivers',type:'number'},{label:'Overtime',name:'overtime',type:'number'},{label:'Payroll Taxes',name:'taxes',type:'number'},{label:'Notes',name:'notes',type:'textarea'}]:[{label:'Month',name:'period',type:'month'},{label:'Office Payroll',name:'office',type:'number'},{label:'Field / Install Payroll',name:'field',type:'number'},{label:'Breakdown Payroll',name:'breakdown',type:'number'},{label:'Drivers',name:'drivers',type:'number'},{label:'Overtime',name:'overtime',type:'number'},{label:'Payroll Taxes',name:'taxes',type:'number'},{label:'Notes',name:'notes',type:'textarea'}];makeForm('laborForm',fields,'labor',{beforeSave:o=>o.mode=laborMode});}
function del(store,id){if(confirm('Delete this record?')){data[store]=data[store].filter(x=>x.id!=id);save(store);renderAll();}}
function table(id,heads,rows,store,ids=[]){document.getElementById(id).innerHTML='<tr>'+heads.map(h=>`<th>${h}</th>`).join('')+'<th></th></tr>'+rows.map((r,i)=>`<tr>${r.map(c=>`<td>${c||''}</td>`).join('')}<td class="actions"><button onclick="del('${store}',${ids[i]})">Delete</button></td></tr>`).join('');}
function sum(arr,field){return arr.reduce((a,o)=>a+Number(o[field]||0),0)} function totalObj(o,ignore=[]){return Object.keys(o).filter(k=>!ignore.includes(k)).reduce((s,k)=>s+(isFinite(o[k])?Number(o[k]||0):0),0)}



function testScheduleStorage(){
  const status=document.getElementById('scheduleStorageStatus');
  try{
    const key='dsp_schedule_test';
    localStorage.setItem(key,'ok-'+Date.now());
    const ok=localStorage.getItem(key)||'';
    localStorage.removeItem(key);
    status.textContent=ok.startsWith('ok-')?' Storage OK ✓':' Storage test failed';
  }catch(e){
    status.textContent=' Storage full or blocked. Clear browser storage/photos, then retry.';
  }
}

function renderEventTable(){
  const el=document.getElementById('eventTable');
  if(!el) return;
  const rows=data.events
    .slice()
    .sort((a,b)=>(String(a.date||'')+String(a.access||'')).localeCompare(String(b.date||'')+String(b.access||'')))
    .map(e=>`<tr class="clickableRow" onclick="openEventDetails(${e.id})"><td>${esc(e.date||'')}</td><td>${esc(e.client||'')}</td><td>${esc(e.venue||'')}</td><td>${esc(e.access||'')}</td><td>${esc(e.photo||'')}</td><td>${esc(e.ceremony||'')}</td><td>${esc(e.strip||'')}</td><td>${esc([e.leadInstaller,e.crew,e.truck].filter(Boolean).join(' / '))}</td><td><button class="secondary" onclick="event.stopPropagation();openEventDetails(${e.id})">Open</button><button class="secondary" onclick="event.stopPropagation();del('events',${e.id})">Delete</button></td></tr>`)
    .join('');
  el.innerHTML='<tr><th>Date</th><th>Client</th><th>Venue</th><th>Access</th><th>Photo</th><th>Ceremony</th><th>Strip</th><th>Crew/Truck</th><th>Actions</th></tr>'+(rows||'<tr><td colspan="9">No events saved yet.</td></tr>');
}

function setScheduleView(view){
  document.getElementById('scheduleListView').classList.toggle('hide',view!=='list');
  document.getElementById('scheduleCalendarView').classList.toggle('hide',view!=='calendar');
  document.getElementById('scheduleListBtn').classList.toggle('active',view==='list');
  document.getElementById('scheduleCalendarBtn').classList.toggle('active',view==='calendar');
  if(view==='calendar') renderCalendar();
}
function calendarToday(){
  const d=new Date();
  document.getElementById('calendarMonth').value=d.toISOString().slice(0,7);
  renderCalendar();
}
function localISODate(d){const y=d.getFullYear();const m=String(d.getMonth()+1).padStart(2,'0');const day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`;}
function renderCalendar(){
  const container=document.getElementById('scheduleCalendar');
  if(!container) return;
  const monthInput=document.getElementById('calendarMonth');
  if(monthInput && !monthInput.value){monthInput.value=new Date().toISOString().slice(0,7)}
  const month=(monthInput?.value)||new Date().toISOString().slice(0,7);
  const salesFilter=(document.getElementById('calendarSalesFilter')?.value)||'';
  const [yy,mm]=month.split('-').map(Number);
  const first=new Date(yy,mm-1,1);
  const start=new Date(first); start.setDate(first.getDate()-first.getDay());
  const events=data.events.filter(e=>(e.date||'').slice(0,7)===month && (!salesFilter || e.salesperson===salesFilter)).sort((a,b)=>(String(a.date||'')+String(a.access||'')).localeCompare(String(b.date||'')+String(b.access||'')));
  const byDate={}; events.forEach(e=>{(byDate[e.date]=byDate[e.date]||[]).push(e)});
  const heads=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<div class="calendarHead">${d}</div>`).join('');
  let days='';
  for(let i=0;i<42;i++){
    const d=new Date(start); d.setDate(start.getDate()+i);
    const iso=localISODate(d);
    const inMonth=(d.getMonth()===(mm-1));
    const evs=byDate[iso]||[];
    days+=`<div class="calendarDay ${inMonth?'':'muted'}"><div class="calendarDate">${d.getDate()}</div>${evs.map(e=>`<div class="calendarEvent" onclick="openEventDetails(${e.id})"><b>${esc(e.client||'Client Not Listed')}</b><span>${esc(e.venue||'Venue Not Listed')}</span></div>`).join('')}</div>`;
  }
  container.innerHTML=`<div class="calendarGrid">${heads}${days}</div>`;
  const summary=document.getElementById('calendarSummary');
  if(summary) summary.textContent=`${events.length} event(s) shown for ${month}${salesFilter?' — '+salesFilter:''}. Click an event to view full details.`;
}
function openEventDetails(id){
  const e=data.events.find(x=>String(x.id)===String(id));
  if(!e) return;
  const title=document.getElementById('eventModalTitle');
  const sub=document.getElementById('eventModalSub');
  const body=document.getElementById('eventModalBody');
  title.textContent=e.client||'Event Details';
  sub.textContent=[e.date,e.venue,e.salesperson].filter(Boolean).join(' • ');
  const fields=[
    ['Event Date',e.date],['Client',e.client],['Venue',e.venue],['Salesperson',e.salesperson],
    ['Access Time',e.access],['Setup Start',e.setup],['Photo Time',e.photo],['Ceremony Time',e.ceremony],
    ['Cocktail Hour',e.cocktail],['Reception Start',e.reception],['Strip Time',e.strip],['Exit Deadline',e.exit],
    ['Lead Installer',e.leadInstaller],['Crew',e.crew],['Truck / Van',e.truck]
  ];
  body.innerHTML='<div class="detailGrid">'+fields.map(([k,v])=>`<div class="detailItem"><b>${esc(k)}</b>${esc(v||'-')}</div>`).join('')+'</div><div class="detailItem" style="margin-top:10px"><b>Notes / Venue Logistics</b><div class="detailNotes">'+esc(e.notes||'-')+'</div></div><div style="margin-top:12px"><button class="secondary" onclick="printEventDetails('+e.id+')">🖨 Print Event</button><button class="secondary" onclick="emailEventDetails('+e.id+')">✉ Email Event</button></div>';
  document.getElementById('eventModal').classList.add('active');
}
function closeEventDetails(){document.getElementById('eventModal').classList.remove('active');}
function eventDetailsText(id){
  const e=data.events.find(x=>String(x.id)===String(id)); if(!e) return '';
  return `DSP COMMAND Event Details\nClient: ${e.client||''}\nVenue: ${e.venue||''}\nEvent Date: ${e.date||''}\nSalesperson: ${e.salesperson||''}\nAccess Time: ${e.access||''}\nSetup Start: ${e.setup||''}\nPhoto Time: ${e.photo||''}\nCeremony Time: ${e.ceremony||''}\nCocktail Hour: ${e.cocktail||''}\nReception Start: ${e.reception||''}\nStrip Time: ${e.strip||''}\nExit Deadline: ${e.exit||''}\nLead Installer: ${e.leadInstaller||''}\nCrew: ${e.crew||''}\nTruck / Van: ${e.truck||''}\nNotes / Venue Logistics: ${e.notes||''}`;
}
function printEventDetails(id){
  const w=window.open('','_blank');
  w.document.write('<pre style="font-family:Arial;white-space:pre-wrap">'+esc(eventDetailsText(id))+'</pre>');
  w.document.close(); w.focus(); w.print();
}
function emailEventDetails(id){
  const e=data.events.find(x=>String(x.id)===String(id))||{};
  window.location.href='mailto:info@dspfloral.com?subject='+encodeURIComponent('DSP Event Details - '+(e.client||'Event'))+'&body='+encodeURIComponent(eventDetailsText(id));
}
function renderAll(){
let bookedLeads=data.leads.filter(l=>l.status==='Booked'); let rev=sum(data.fin,'revenue')+sum(data.fin,'rental')+sum(data.bookings,'amount')+sum(bookedLeads,'estimate'); let flower=sum(data.fin,'flower')+data.bills.filter(b=>(b.category||'').toLowerCase().includes('flower')||(b.category||'').toLowerCase().includes('greenery')).reduce((a,b)=>a+Number(b.amount||0),0); let labor=sum(data.fin,'labor')+data.labor.reduce((a,l)=>a+totalObj(l,['id','mode','period','notes']),0); let over=data.over.reduce((a,o)=>a+totalObj(o,['id','month','notes']),0); let bills=sum(data.bills,'amount');
let kpis=[['Revenue Total',money(rev)],['Future Booked',money(sum(data.bookings,'amount')+sum(bookedLeads,'estimate'))],['Leads',data.leads.length],['Bookings',data.bookings.length+bookedLeads.length],['Flower Cost %',pct(rev?flower/rev*100:0)],['Labor Cost %',pct(rev?labor/rev*100:0)],['Overhead %',pct(rev?over/rev*100:0)],['Net Profit Est.',money(rev-flower-labor-over-bills+flower)]]; document.getElementById('cards').innerHTML=kpis.map(x=>`<div class="card"><b>${x[0]}</b><div class="num">${x[1]}</div></div>`).join('');
table('leadTable',['Client','Venue','Sales','Appt','Type','Location','Estimate','Status'],data.leads.map(l=>[l.client,l.venue,l.salesperson,l.apptDate,l.apptType,l.location,money(l.estimate),`<span class="pill">${l.status}</span>`]),'leads',data.leads.map(x=>x.id));
table('bookingTable',['Week','Date','Sales','Client','Venue','Amount','Commission','Location'],data.bookings.map(b=>[b.weekOf,b.date,b.salesperson,b.client,b.venue,money(b.amount),money(Number(b.amount||0)*Number(b.commissionPct||10)/100),b.location]),'bookings',data.bookings.map(x=>x.id));
renderEventTable();
renderCalendar();
table('prodTable',['Date','Client','Designer','Flowers','Equipment','Personal','Status'],data.prod.map(p=>[p.date,p.client,p.designer,p.flowers,p.equipment,p.personal,`<span class="pill">${p.status}</span>`]),'prod',data.prod.map(x=>x.id));
table('photoTable',['Event','Type','Notes','Photos'],data.photos.map(p=>[p.event,p.type,p.notes,`<div class="thumbs">${(p.images||[]).map(src=>`<img src="${src}">`).join('')}</div>`]),'photos',data.photos.map(x=>x.id));
table('venueTable',['Venue','Location','Contact','Email','Phone','Commission','Owner','Last Visit'],data.venues.map(v=>[v.venue,v.location,v.contact,v.email,v.phone,(v.commission||10)+'%',v.salesperson,v.lastVisit]),'venues',data.venues.map(x=>x.id));
table('laborTable',['Mode','Period','Office','Install/Field','Breakdown','Drivers','Overtime','Taxes'],data.labor.map(l=>[l.mode,l.period,money(l.office),money(l.field||l.install),money(l.breakdown),money(l.drivers),money(l.overtime),money(l.taxes)]),'labor',data.labor.map(x=>x.id));
table('billTable',['Date','Month','Vendor','Category','Amount','Invoice','File'],data.bills.map(b=>[b.date,b.month,b.vendor,b.category,money(b.amount),b.invoice,b.fileName||'']),'bills',data.bills.map(x=>x.id));
table('finTable',['Month','Revenue','Rental','Flower','Labor','Trucking','Misc','Gross Est.'],data.fin.map(f=>[f.month,money(f.revenue),money(f.rental),money(f.flower),money(f.labor),money(f.trucking),money(f.misc),money(Number(f.revenue||0)+Number(f.rental||0)-Number(f.flower||0)-Number(f.labor||0)-Number(f.trucking||0)-Number(f.misc||0))]),'fin',data.fin.map(x=>x.id));
table('overTable',['Month','Rents','Utilities','Phone/Internet','Insurance','Health','Vehicles','Other Total'],data.over.map(o=>[o.month,money(o.rent),money(o.utilities),money(o.phoneInternet),money(o.insurance),money(o.health),money(o.vehicles),money(Number(o.professional||0)+Number(o.software||0)+Number(o.marketing||0)+Number(o.other||0))]),'over',data.over.map(x=>x.id));
document.getElementById('dashEvents').innerHTML='<tr><th>Date</th><th>Venue</th><th>Client</th><th>Access</th><th>Photo</th><th>Strip</th></tr>'+data.events.slice(-8).map(e=>`<tr><td>${e.date}</td><td>${e.venue}</td><td>${e.client}</td><td>${e.access}</td><td>${e.photo}</td><td>${e.strip}</td></tr>`).join('');
let sources={}; data.leads.forEach(l=>sources[l.source||l.venue||'Unknown']=(sources[l.source||l.venue||'Unknown']||0)+Number(l.estimate||0)); data.bookings.forEach(b=>sources[b.venue||'Unknown']=(sources[b.venue||'Unknown']||0)+Number(b.amount||0)); document.getElementById('dashVenues').innerHTML='<tr><th>Source / Venue</th><th>Value</th></tr>'+Object.entries(sources).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>`<tr><td>${x[0]}</td><td>${money(x[1])}</td></tr>`).join('');
document.getElementById('salesTable').innerHTML='<tr><th>Salesperson</th><th>Leads</th><th>Bookings</th><th>Booked Revenue</th><th>Close Rate</th></tr>'+sales.map(s=>{let ls=data.leads.filter(l=>l.salesperson==s), bs=ls.filter(l=>l.status=='Booked'), bk=data.bookings.filter(b=>b.salesperson==s); return `<tr><td>${s}</td><td>${ls.length}</td><td>${bs.length+bk.length}</td><td>${money(bs.reduce((a,l)=>a+Number(l.estimate||0),0)+bk.reduce((a,b)=>a+Number(b.amount||0),0))}</td><td>${pct(ls.length?bs.length/ls.length*100:0)}</td></tr>`}).join('');
renderReports();}
function monthFilter(arr,field,m){return arr.filter(x=>(x[field]||'').slice(0,7)===m)} function yearFilter(arr,field,y){return arr.filter(x=>(x[field]||'').slice(0,4)==String(y))}
function reportNumbers(type,period){let byM=type==='Monthly'; let f=(arr,field)=>byM?monthFilter(arr,field,period):yearFilter(arr,field,period); let fins=f(data.fin,'month'), overs=f(data.over,'month'), bills=f(data.bills,'month'), books=f(data.bookings,'date'), leads=f(data.leads,'apptDate'), events=f(data.events,'date'); let revenue=sum(fins,'revenue')+sum(fins,'rental')+sum(books,'amount')+sum(leads.filter(l=>l.status==='Booked'),'estimate'); let flower=sum(fins,'flower')+bills.filter(b=>(b.category||'').toLowerCase().includes('flower')||(b.category||'').toLowerCase().includes('greenery')).reduce((a,b)=>a+Number(b.amount||0),0); let labor=sum(fins,'labor')+f(data.labor,'period').reduce((a,l)=>a+totalObj(l,['id','mode','period','notes']),0); let overhead=overs.reduce((a,o)=>a+totalObj(o,['id','month','notes']),0); let cogs=sum(bills,'amount'); return {revenue,flower,labor,overhead,cogs,leads:leads.length,bookings:books.length+leads.filter(l=>l.status==='Booked').length,events:events.length,net:revenue-flower-labor-overhead-(cogs-flower)};}
function renderReports(){let type=document.getElementById('reportType')?.value||'Monthly'; let period=type==='Monthly'?document.getElementById('reportMonth').value:document.getElementById('reportYear').value; if(!document.getElementById('reports'))return; let r=reportNumbers(type,period); document.getElementById('reports').innerHTML=`<div class="panel"><h3>${type} Report: ${period}</h3><div class="cards"><div class="card"><b>Revenue</b><div class="num">${money(r.revenue)}</div></div><div class="card"><b>Leads</b><div class="num">${r.leads}</div></div><div class="card"><b>Bookings</b><div class="num">${r.bookings}</div></div><div class="card"><b>Events</b><div class="num">${r.events}</div></div><div class="card"><b>Flower Cost</b><div class="num">${money(r.flower)}</div></div><div class="card"><b>Labor</b><div class="num">${money(r.labor)}</div></div><div class="card"><b>Overhead</b><div class="num">${money(r.overhead)}</div></div><div class="card"><b>Net Profit Est.</b><div class="num">${money(r.net)}</div></div></div><table><tr><th>Metric</th><th>Percent of Revenue</th></tr><tr><td>Flower %</td><td>${pct(r.revenue?r.flower/r.revenue*100:0)}</td></tr><tr><td>Labor %</td><td>${pct(r.revenue?r.labor/r.revenue*100:0)}</td></tr><tr><td>Overhead %</td><td>${pct(r.revenue?r.overhead/r.revenue*100:0)}</td></tr></table></div>`;}
function savePhotos(){let files=[...document.getElementById('photoFiles').files]; if(!files.length){alert('Choose photo files first.');return} Promise.all(files.map(file=>new Promise(res=>{let r=new FileReader(); r.onload=()=>res(r.result); r.readAsDataURL(file)}))).then(images=>{data.photos.push({id:Date.now(),event:document.getElementById('photoEvent').value,type:document.getElementById('photoType').value,notes:document.getElementById('photoNotes').value,images}); save('photos'); document.getElementById('photoFiles').value='';document.getElementById('photoEvent').value='';document.getElementById('photoNotes').value=''; renderAll(); alert('Photos saved.');});}
function parseCSV(txt){let lines=txt.split(/\r?\n/).filter(Boolean); if(!lines.length)return[]; let headers=lines[0].split(',').map(h=>h.trim()); return lines.slice(1).map(line=>{let vals=line.split(','); let o={id:Date.now()+Math.random()}; headers.forEach((h,i)=>o[h]=vals[i]?.trim()||''); return normalizeLead(o);});}
function normalizeLead(o){return {id:o.id||Date.now()+Math.random(),client:o.client||o.name||o.Client||o.Name||'',email:o.email||o.Email||'',phone:o.phone||o.Phone||'',venue:o.venue||o.Venue||'',salesperson:o.salesperson||o.Salesperson||document.getElementById('importSales')?.value||'',source:o.source||o.Source||'',status:o.status||o.Status||document.getElementById('importStatus')?.value||'New Lead',estimate:o.estimate||o.Estimate||'',weddingDate:o.weddingDate||o['Wedding Date']||'',apptDate:o.appointmentDate||o.apptDate||'',notes:o.notes||o.Notes||''};}
function loadLeadCsv(e){let f=e.target.files[0]; if(!f)return; let r=new FileReader(); r.onload=()=>{importPreview=parseCSV(r.result); renderLeadPreview();}; r.readAsText(f);}
function previewPastedLeads(){let sp=document.getElementById('importSales').value, st=document.getElementById('importStatus').value; importPreview=document.getElementById('leadPaste').value.split(/\r?\n/).filter(Boolean).map(line=>normalizeLead({client:line, salesperson:sp, status:st, notes:'Imported from pasted email/list'})); renderLeadPreview();}
function renderLeadPreview(){document.getElementById('leadImportTable').innerHTML='<tr><th>Client</th><th>Email</th><th>Phone</th><th>Venue</th><th>Sales</th><th>Status</th></tr>'+importPreview.map(l=>`<tr><td>${l.client}</td><td>${l.email}</td><td>${l.phone}</td><td>${l.venue}</td><td>${l.salesperson}</td><td>${l.status}</td></tr>`).join('');}
function commitImportLeads(){if(!importPreview.length){alert('No preview leads to save.');return} data.leads.push(...importPreview); save('leads'); importPreview=[]; renderLeadPreview(); renderAll(); alert('Imported into Leads.');}
function recordSummary(cat,o){return Object.entries(o).filter(([k,v])=>v&&k!=='id'&&k!=='images').slice(0,8).map(([k,v])=>`${k}: ${String(v).slice(0,80)}`).join(' • ')}
function searchableRecords(){return Object.entries({Leads:data.leads,'Weekly Booking':data.bookings,Schedule:data.events,Production:data.prod,'Production Photos':data.photos,Venues:data.venues,Labor:data.labor,'Vendor Bills':data.bills,Financials:data.fin,Overhead:data.over,'Sales Team':sales.map(name=>({salesperson:name,name}))}).flatMap(([category,items])=>items.map(item=>({category,item,text:JSON.stringify(item).toLowerCase(),summary:recordSummary(category,item)})));}
function runSearch(fromPage=false){let q=((fromPage?document.getElementById('searchPageInput').value:document.getElementById('globalSearch').value)||'').trim().toLowerCase(); let selected=(fromPage?document.getElementById('searchSalesFilter').value:document.getElementById('globalSalesFilter').value)||''; if(!q && document.getElementById('searchPageInput').value)q=document.getElementById('searchPageInput').value.trim().toLowerCase(); let terms=q.split(/\s+/).filter(Boolean), st=selected.toLowerCase(); let results=searchableRecords().filter(r=>(terms.length?terms.every(t=>r.text.includes(t)):true)&&(st?r.text.includes(st):true)).slice(0,100); show('Search'); document.getElementById('searchPageInput').value=q;document.getElementById('globalSearch').value=q;document.getElementById('searchSalesFilter').value=selected;document.getElementById('globalSalesFilter').value=selected; document.getElementById('searchResults').innerHTML='<tr><th>Category</th><th>Best Match</th><th>Details</th></tr>'+(results.map(r=>`<tr onclick="show('${r.category==='Weekly Booking'?'Weekly Booking':r.category}')"><td><b>${r.category}</b></td><td>${r.summary}</td><td>${Object.entries(r.item).filter(([k,v])=>v&&k!=='images').map(([k,v])=>`<span class="pill">${k}: ${String(v).slice(0,60)}</span>`).join('')}</td></tr>`).join('')||'<tr><td colspan="3">No results found.</td></tr>');}
function clearSearch(){['globalSearch','searchPageInput'].forEach(id=>document.getElementById(id).value='');['globalSalesFilter','searchSalesFilter'].forEach(id=>document.getElementById(id).value='');document.getElementById('searchResults').innerHTML='<tr><th>Category</th><th>Best Match</th><th>Details</th></tr>';}
function searchSalesperson(name){document.getElementById('searchSalesFilter').value=name;document.getElementById('globalSalesFilter').value=name;runSearch(true)}
function askAI(){let q=document.getElementById('aiQ').value.toLowerCase();let y=new Date().getFullYear();let r=reportNumbers('Yearly',y);let answer='Current snapshot:\nRevenue: '+money(r.revenue)+'\nNet Profit Est: '+money(r.net)+'\nFlower %: '+pct(r.revenue?r.flower/r.revenue*100:0)+'\nLabor %: '+pct(r.revenue?r.labor/r.revenue*100:0)+'\nOverhead %: '+pct(r.revenue?r.overhead/r.revenue*100:0); if(q.includes('sales')) answer+='\n\nSales table:\n'+document.getElementById('salesTable').innerText; if(q.includes('venue')||q.includes('source')) answer+='\n\nTop venues/sources:\n'+document.getElementById('dashVenues').innerText; if(q.includes('booking')) answer+='\n\nBookings: '+data.bookings.length; document.getElementById('aiResult').textContent=answer;}

function sectionText(sectionName){
  const sec=document.getElementById(sectionName||currentSection);
  if(!sec) return '';
  const clone=sec.cloneNode(true);
  clone.querySelectorAll('button,input,select,textarea').forEach(el=>{
    if(el.tagName==='INPUT' || el.tagName==='TEXTAREA'){
      const val=el.value||el.getAttribute('value')||'';
      const span=document.createElement('span'); span.textContent=val; el.replaceWith(span);
    } else if(el.tagName==='SELECT'){
      const span=document.createElement('span'); span.textContent=el.value||''; el.replaceWith(span);
    } else el.remove();
  });
  return clone.innerText.replace(/\n{3,}/g,'\n\n').trim();
}
function printCurrentSection(){
  document.querySelectorAll('.section').forEach(x=>x.classList.remove('active'));
  const sec=document.getElementById(currentSection); if(sec) sec.classList.add('active');
  document.getElementById('title').textContent=currentSection;
  window.print();
}
function emailCurrentSection(){
  const subject=encodeURIComponent('DSP COMMAND - '+currentSection);
  const body=encodeURIComponent(sectionText(currentSection) || 'DSP COMMAND '+currentSection);
  window.location.href='mailto:info@dspfloral.com?subject='+subject+'&body='+body;
}
async function shareCurrentSection(){
  const text='DSP COMMAND - '+currentSection+'\n\n'+sectionText(currentSection);
  if(navigator.share){
    try{ await navigator.share({title:'DSP COMMAND - '+currentSection,text}); return; }catch(e){}
  }
  try{ await navigator.clipboard.writeText(text); alert('Section copied. You can paste it into text, email, or notes.'); }
  catch(e){ alert('Share is not available in this browser. Use Print or Email.'); }
}

function updateNetStatus(){let el=document.getElementById('netStatus'); el.textContent=navigator.onLine?'Online':'Offline'; el.className='status '+(navigator.onLine?'online':'offline');} window.addEventListener('online',updateNetStatus);window.addEventListener('offline',updateNetStatus); if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js?v=21').then(r=>r.update()).catch(()=>{}));}
function allDSPData(){return {version:'DSP_COMMAND_v21_storage_safe_schedule',exportedAt:new Date().toISOString(),appleId:localStorage.getItem('dsp_appleId')||'',data};}
function saveAppleId(){localStorage.setItem('dsp_appleId',document.getElementById('appleIdEmail').value.trim());alert('Apple ID label saved.');}
function loadBackupFields(){document.getElementById('appleIdEmail').value=localStorage.getItem('dsp_appleId')||'';document.getElementById('lastBackup').value=localStorage.getItem('dsp_lastBackup')||'No backup exported yet';}
function exportBackup(){let blob=new Blob([JSON.stringify(allDSPData(),null,2)],{type:'application/json'});let a=document.createElement('a');let stamp=new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');a.href=URL.createObjectURL(blob);a.download='DSP_COMMAND_backup_'+stamp+'.json';a.click();URL.revokeObjectURL(a.href);localStorage.setItem('dsp_lastBackup',new Date().toLocaleString());loadBackupFields();}
function importBackup(evt){let file=evt.target.files[0]; if(!file)return; let r=new FileReader(); r.onload=()=>{try{let imported=JSON.parse(r.result);let d=imported.data||imported;Object.keys(blank).forEach(k=>{if(Array.isArray(d[k])){data[k]=d[k];save(k)}});if(imported.appleId)localStorage.setItem('dsp_appleId',imported.appleId);localStorage.setItem('dsp_lastBackup','Imported '+new Date().toLocaleString());loadBackupFields();renderAll();alert('Backup imported.')}catch(e){alert('Import failed.')}}; r.readAsText(file);evt.target.value='';}
nav(); initForms(); renderAll(); updateNetStatus(); loadBackupFields();
