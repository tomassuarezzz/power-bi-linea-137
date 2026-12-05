const views = { portada:"Portada", general:"Información general", victimas:"Víctimas", agresores:"Agresores", violencia:"Violencia" };
const labels = { vg:"Género de la víctima", ag:"Género del agresor", age:"Rango etario", vq:"Cantidad de víctimas", aq:"Cantidad de agresores", kind:"Tipo de violencia" };
const filtersByView = {general:["vg","ag"],victimas:["age","vg","vq"],agresores:["ag","aq"],violencia:["kind","vg"]};
const months = Object.keys(reportData.all).sort();
const report = document.querySelector("#report");
const number = new Intl.NumberFormat("es-AR",{maximumFractionDigits:2});
const date = new Intl.DateTimeFormat("es-AR",{month:"short",year:"numeric",timeZone:"UTC"});
const monthName = key => date.format(new Date(key+"-01T00:00:00Z"));
const fmt = value => typeof value==="number" ? number.format(value) : value;
const colors = ["#d9f529","#789608","#252525","#adc646","#607421","#b9bdad"];
const ordered = map => Object.entries(map).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"es"));
const option = (value,label=value) => new Option(label,value);
const state = {};
for (const key of Object.keys(filtersByView)) state[key]={from:months[0],to:months.at(-1),field:"",value:""};
function panel(title) {
  const section=document.createElement("section");section.className="panel";
  const heading=document.createElement("h2");heading.textContent=title;section.append(heading);
  return section;
}
function metric(title,value) {
  const item=document.createElement("div");item.className="metric";
  const strong=document.createElement("strong");item.textContent=title;strong.textContent=fmt(value);item.append(strong);
  return item;
}
function rowsChart(title,entries,{pie=false,percent=false,wide=false}={}) {
  const item=panel(title);
  if(wide)item.classList.add("wide");
  if(!entries.length){item.append("Sin datos publicados para este corte.");return item;}
  const sum=entries.reduce((total,[,n])=>total+n,0), max=Math.max(...entries.map(([,n])=>n),1);
  if(pie&&sum){
    const circle=document.createElement("div");circle.className="pie";circle.setAttribute("aria-hidden","true");
    let start=0;
    circle.style.background="conic-gradient("+entries.map(([,n],i)=>{
      const end=start+n/sum*100;
      const segment=colors[i%colors.length]+" "+start+"% "+end+"%";start=end;return segment;
    }).join(",")+")";item.append(circle);
  }
  for(const [name,n] of entries){
    const row=document.createElement("div");row.className="bar-row";
    const label=document.createElement("span");label.textContent=name;
    const rail=document.createElement("span");rail.className="rail";rail.setAttribute("aria-hidden","true");
    const bar=document.createElement("b");bar.style.width=n/max*100+"%";rail.append(bar);
    const value=document.createElement("strong");value.textContent=percent&&sum?fmt(n/sum*100)+" %":fmt(n);
    row.append(label,rail,value);item.append(row);
  }
  return item;
}
function trend(entries) {
  const item=panel("Línea de tiempo de los llamados");item.classList.add("wide");
  if(!entries.length){item.append("Sin datos publicados para este corte.");return item;}
  const canvas=document.createElement("canvas");canvas.className="line";canvas.width=850;canvas.height=192;canvas.setAttribute("aria-hidden","true");item.append(canvas);
  const ctx=canvas.getContext("2d"), max=Math.max(...entries.map(([,n])=>n),1), step=775/Math.max(entries.length-1,1);
  ctx.font="13px Arial";ctx.fillStyle="#222";ctx.strokeStyle="#b8bcab";
  for(let i=0;i<=4;i++){
    const y=18+i*34;ctx.beginPath();ctx.moveTo(44,y);ctx.lineTo(825,y);ctx.stroke();ctx.fillText(fmt(Math.round(max*(1-i/4))),3,y+4);
  }
  ctx.strokeStyle="#789608";ctx.lineWidth=3;ctx.beginPath();
  entries.forEach(([,n],i)=>{const x=45+i*step,y=154-n/max*136;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();
  entries.forEach(([key,n],i)=>{const x=45+i*step,y=154-n/max*136;ctx.fillStyle="#789608";ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();if(i%Math.ceil(entries.length/8)===0){ctx.fillStyle="#222";ctx.fillText(monthName(key),Math.min(x-12,782),176);}});
  const details=document.createElement("details");const summary=document.createElement("summary");summary.textContent="Ver valores mensuales";details.append(summary);
  const list=document.createElement("ul");
  for(const [key,n] of entries){const li=document.createElement("li");li.textContent=monthName(key)+": "+fmt(n);list.append(li);}
  details.append(list);item.append(details);return item;
}
function breakdown(title,map,mainValues,subOrder) {
  const item=panel(title);item.classList.add("wide");
  for(const value of mainValues){
    const h=document.createElement("h3");h.textContent=value;item.append(h);
    const parts=subOrder.map(group=>[group,map[value+"|"+group]||0]).filter(([,n])=>n);
    const sum=parts.reduce((n,[,v])=>n+v,0);
    if(!sum){const p=document.createElement("p");p.textContent="Sin desglose publicado.";item.append(p);continue;}
    const stack=document.createElement("div");
    stack.style.cssText="display:flex;height:1.25rem;border-radius:.25rem;overflow:hidden";
    stack.setAttribute("aria-hidden","true");
    const list=document.createElement("p");
    list.style.fontSize=".86rem";
    parts.forEach(([group,n],i)=>{
      const segment=document.createElement("span");segment.style.cssText="width:"+n/sum*100+"%;background:"+colors[i%colors.length];stack.append(segment);
      const label=document.createElement("span");label.textContent=(i?" · ":"")+group+" "+fmt(n);list.append(label);
    });
    item.append(stack,list);
  }
  return item;
}
function controls(view,current){
  const aside=document.createElement("aside");
  const period=document.createElement("div");period.className="filter period";
  for(const [key,label] of [["from","Desde"],["to","Hasta"]]){
    const wrap=document.createElement("label"), select=document.createElement("select");wrap.textContent=label;
    select.append(...months.map(m=>option(m,monthName(m))));select.value=current[key];
    select.onchange=()=>{current[key]=select.value;if(current.from>current.to)current[key==="from"?"to":"from"]=select.value;render();};
    wrap.append(select);period.append(wrap);
  }
  aside.append(period);
  for(const field of filtersByView[view]){
    const wrap=document.createElement("label"), select=document.createElement("select");wrap.className="filter";wrap.textContent=labels[field];
    const options=Object.keys(reportData).filter(key=>key.startsWith(field+":")&&Object.keys(reportData[key]).length).map(key=>key.slice(field.length+1));
    select.append(option("","Todas"),...options.sort((a,b)=>a.localeCompare(b,"es",{numeric:true})).map(v=>option(v)));
    if(current.field===field)select.value=current.value;
    select.onchange=()=>{current.field=select.value?field:"";current.value=select.value;render();};
    wrap.append(select);aside.append(wrap);
  }
  const clear=document.createElement("button");clear.className="button";clear.textContent="Limpiar filtros";
  clear.onclick=()=>{Object.assign(current,{from:months[0],to:months.at(-1),field:"",value:""});render();};
  aside.append(clear);
  const note=document.createElement("p");note.className="note";note.textContent="Podés combinar un rango mensual con un filtro de categoría. Al elegir otra categoría se reemplaza la anterior.";aside.append(note);
  return aside;
}
function render(){
  const hash=location.hash.slice(1), view=Object.hasOwn(views,hash)?hash:"general";
  document.querySelector("#title").textContent=views[view];
  const nav=document.querySelector("nav");
  nav.replaceChildren(...Object.entries(views).map(([key,label])=>{const a=document.createElement("a");a.href="#"+key;a.textContent=label;if(key===view)a.setAttribute("aria-current","page");return a;}));
  report.replaceChildren();
  if(view==="portada"){
    const intro=document.createElement("section");intro.className="plain";intro.style.background="transparent";
    intro.innerHTML='<h2>Llamados por violencia familiar · Línea 137</h2><p>Proyecto individual de Coderhouse realizado en Power BI. Enero de 2023 a abril de 2024.</p><p>Explorá la evolución de los llamados, las características registradas de víctimas y agresores y los tipos de violencia reportados.</p><a class="button" href="#general">Abrir Información general</a>';
    report.append(intro);return;
  }
  const current=state[view], source=reportData[current.field?current.field+":"+current.value:"all"]||{};
  const selected=months.filter(m=>m>=current.from&&m<=current.to&&source[m]);
  const totals=[0,0,0,...Array.from({length:8},()=>Object.create(null))];
  for(const m of selected)source[m].forEach((v,i)=>{
    if(i<3)totals[i]+=v;
    else for(const [label,n] of Object.entries(v))totals[i][label]=(totals[i][label]||0)+n;
  });
  const [cases,victims,aggressors,vg,ag,ages,counts,relations,relationsGender,kinds,kindAge]=totals;
  const ageOrder=ordered(ages).map(([key])=>key).filter(key=>key!=="Sin dato");
  const displayedKinds=ordered(kinds).filter(([key])=>key!=="Otras / no aplica");
  const layout=document.createElement("div");layout.className="layout";
  const body=document.createElement("div"), cards=document.createElement("div"), charts=document.createElement("div");cards.className="cards";charts.className="charts";
  if(view==="general"){
    cards.append(metric("Total de casos",cases),metric("Total de víctimas",victims),metric("Total de agresores",aggressors));
    charts.append(trend(selected.map(m=>[m,source[m][0]])),rowsChart("Distribución de casos por género de la víctima",ordered(vg),{pie:true,percent:true}),rowsChart("Distribución de casos por género del agresor",ordered(ag),{pie:true,percent:true}));
  } else if(view==="victimas"){
    cards.append(metric("Total de víctimas",victims),metric("Promedio de víctimas por caso",cases?victims/cases:"—"),metric("Rango etario registrado más frecuente",ageOrder[0]||"—"));
    charts.append(rowsChart("Casos por rango etario",ordered(ages)),rowsChart("Cantidad de víctimas registradas por caso",ordered(counts)));
  } else if(view==="agresores"){
    cards.append(metric("Total de agresores",aggressors),metric("Promedio de agresores por caso",cases?aggressors/cases:"—"),metric("Grupos de género visibles",Object.keys(ag).length));
    const orderedRelations=ordered(relations);
    charts.append(rowsChart("Casos por vínculo con la víctima",orderedRelations,{wide:true}),breakdown("Género del agresor en los cinco vínculos más frecuentes",relationsGender,orderedRelations.slice(0,5).map(([key])=>key),Object.keys(ag)));
  } else {
    cards.append(metric("Total de casos",cases),metric("Categorías destacadas con datos",displayedKinds.length),metric("Casos en otras categorías o «No aplica»",kinds["Otras / no aplica"]||0));
    charts.append(rowsChart("Tipos de violencia más reportados",displayedKinds,{wide:true}),breakdown("Dos tipos más reportados por rango etario registrado",kindAge,displayedKinds.slice(0,2).map(([key])=>key),ageOrder));
  }
  body.append(cards,charts);
  const note=document.createElement("p");note.className="count-note";note.textContent="Versión web con datos agregados. Los grupos pequeños se omiten o se reúnen con otros. Algunos indicadores y filtros difieren del PBIX original.";body.append(note);
  layout.append(body,controls(view,current));report.append(layout);
}
window.addEventListener("hashchange",render);render();
