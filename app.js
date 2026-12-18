import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://ubalajyhxxfskqfgglph.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_-k42WmHnPto_eIo_ZRYl9A_SkEzzHgI";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PEGA_AQUI") && !SUPABASE_ANON_KEY.includes("PEGA_AQUI");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;

const days = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const routines = [
  {name:"Pecho y tríceps", exercises:["Press banca","Press inclinado","Aperturas","Fondos","Extensión de tríceps"]},
  {name:"Espalda y bíceps", exercises:["Jalón al pecho","Remo con barra","Remo sentado","Curl de bíceps","Curl martillo"]},
  {name:"Piernas y abdomen", exercises:["Sentadilla","Prensa","Peso muerto rumano","Extensión de cuádriceps","Abdominales"]},
  {name:"Hombros y brazos", exercises:["Press militar","Elevaciones laterales","Pájaros","Curl de bíceps","Extensión de tríceps"]}
];
const defaultMeals = [
  {name:"Desayuno",foods:"Avena 60 g · Leche 200 ml · Plátano 100 g",kcal:400,protein:20,carbs:58,fat:10},
  {name:"Media mañana",foods:"Yogur griego 200 g · Nueces 15 g",kcal:250,protein:20,carbs:16,fat:12},
  {name:"Comida",foods:"Pollo 180 g · Arroz 80 g · Verduras 150 g",kcal:650,protein:50,carbs:78,fat:12},
  {name:"Merienda",foods:"Pan integral 80 g · Pavo 80 g",kcal:300,protein:25,carbs:39,fat:5},
  {name:"Cena",foods:"Salmón 150 g · Patata 200 g · Ensalada",kcal:600,protein:45,carbs:49,fat:31}
];
const seed = () => ({
  goals:{calories:2200,protein:160,carbs:240,fat:70},
  daily:{date:localDate(),calories:0,protein:0,completedMeals:[]},
  training:[], shopping:[
    {id:id(),name:"Pechuga de pollo",qty:"1 kg",category:"Proteínas",done:false},
    {id:id(),name:"Arroz",qty:"1 kg",category:"Cereales",done:false},
    {id:id(),name:"Huevos",qty:"12 unidades",category:"Proteínas",done:false},
    {id:id(),name:"Avena",qty:"500 g",category:"Cereales",done:false},
    {id:id(),name:"Plátanos",qty:"1 kg",category:"Frutas y verduras",done:false},
    {id:id(),name:"Yogur natural",qty:"8 unidades",category:"Lácteos",done:false},
    {id:id(),name:"Patatas",qty:"2 kg",category:"Frutas y verduras",done:false},
    {id:id(),name:"Aceite de oliva",qty:"1 botella",category:"Otros",done:false}
  ],
  measurements:[], meals:Object.fromEntries(days.map(d=>[d,defaultMeals.map(m=>({...m,id:id(),done:false}))]))
});
let data = seed(), user = null, selectedRoutine = 0, selectedExercise = routines[0].exercises[0], selectedDay = days[new Date().getDay()===0?6:new Date().getDay()-1], saveTimer;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const id = () => crypto.randomUUID();
function localDate(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400);}
function setSync(msg,online=false){$("#sync-state").textContent=msg;$("#sync-state").classList.toggle("online",online);}
function persist(){localStorage.setItem("fittrack-data",JSON.stringify(data));if(user&&supabase){clearTimeout(saveTimer);saveTimer=setTimeout(syncToCloud,650);}render();}
function loadLocal(){try{const raw=localStorage.getItem("fittrack-data");if(raw){const parsed=JSON.parse(raw);data={...seed(),...parsed};}}catch(e){console.warn("No se pudo leer el almacenamiento local",e);}}
async function syncToCloud(){
  if(!user||!supabase||!navigator.onLine){setSync("● Guardado en este iPhone");return;}
  setSync("● Sincronizando…");
  const {error}=await supabase.from("fittrack_data").upsert({user_id:user.id,payload:data,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  if(error){console.error(error);setSync("● Error de sincronización");toast("No se pudo sincronizar. Tus datos siguen guardados en este iPhone.");}
  else setSync("● Sincronizado",true);
}
async function loadCloud(){
  if(!user||!supabase)return;
  setSync("● Cargando…");
  const {data:row,error}=await supabase.from("fittrack_data").select("payload,updated_at").eq("user_id",user.id).maybeSingle();
  if(error){setSync("● Error de conexión");toast("No se pudieron cargar los datos de la nube.");return;}
  if(row?.payload){data={...seed(),...row.payload};localStorage.setItem("fittrack-data",JSON.stringify(data));}
  else await syncToCloud();
  setSync("● Sincronizado",true);render();
}
function showAuth(show){$("#auth-view").classList.toggle("hidden",!show);$("#app-view").classList.toggle("hidden",show);$("#bottom-nav").classList.toggle("hidden",show);}
function showPage(name){$$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${name}`));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));if(name==="progress")drawCharts();}
function render(){
  const today=localDate();if(data.daily.date!==today)data.daily={date:today,calories:0,protein:0,completedMeals:[]};
  const date=new Date();$("#today-label").textContent=date.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();$("#date-chip").textContent=date.toLocaleDateString("es-ES",{day:"2-digit",month:"short"}).toUpperCase();
  $("#home-calories").innerHTML=`${data.daily.calories} <small>kcal</small>`;$("#home-protein").innerHTML=`${data.daily.protein} <small>g</small>`;
  $("#calorie-bar").style.width=`${Math.min(100,data.daily.calories/data.goals.calories*100)}%`;$("#protein-bar").style.width=`${Math.min(100,data.daily.protein/data.goals.protein*100)}%`;
  $("#calorie-left").textContent=Math.max(0,data.goals.calories-data.daily.calories);$("#protein-goal").textContent=data.goals.protein;
  const last=data.measurements.at(-1);$("#home-weight").innerHTML=last?`${last.weight} <small>kg</small>`:"— <small>kg</small>";$("#home-waist").innerHTML=last?`${last.waist} <small>cm</small>`:"— <small>cm</small>";
  $("#home-meals").innerHTML=(data.meals[days[new Date().getDay()===0?6:new Date().getDay()-1]]||[]).map(m=>`<label class="meal-check ${m.done?"done":""}"><input type="checkbox" data-meal-check="${m.id}" ${m.done?"checked":""}><span><strong>${esc(m.name)}</strong><small>${esc(m.foods)}</small></span></label>`).join("");
  renderTraining();renderNutrition();renderShopping();renderProgress();
}
function renderTraining(){
  $("#routine-tabs").innerHTML=routines.map((r,i)=>`<button data-routine="${i}" class="${i===selectedRoutine?"active":""}">DÍA ${i+1}<br>${r.name}</button>`).join("");
  $("#routine-name").textContent=routines[selectedRoutine].name;
  $("#exercise-list").innerHTML=routines[selectedRoutine].exercises.map(e=>`<div class="exercise-row"><span>${esc(e)}</span><button data-exercise="${esc(e)}" class="${e===selectedExercise?"selected":""}">${e===selectedExercise?"● SELECCIONADO":"Seleccionar →"}</button></div>`).join("");
  $("#selected-exercise").textContent=selectedExercise;
  $("#set-rows").innerHTML=[1,2,3].map(n=>`<div class="set-row"><span>${String(n).padStart(2,"0")}</span><input type="number" min="0" step=".5" placeholder="kg" aria-label="Peso serie ${n}" class="set-weight"><input type="number" min="0" step="1" placeholder="reps" aria-label="Repeticiones serie ${n}" class="set-reps"></div>`).join("");
  $("#training-history").innerHTML=data.training.slice().reverse().slice(0,12).map(t=>`<div class="history-item"><div><b>${esc(t.exercise)}</b><br><span>${esc(t.day)} · ${new Date(t.date).toLocaleDateString("es-ES")}</span></div><div>${t.sets.map(s=>`${s.weight}kg × ${s.reps}`).join("<br>")}</div></div>`).join("")||'<p class="muted">Tus ejercicios guardados aparecerán aquí.</p>';
}
function renderNutrition(){
  $("#weekday-tabs").innerHTML=days.map(d=>`<button data-day="${d}" class="${d===selectedDay?"active":""}">${d.slice(0,3)}</button>`).join("");
  const meals=data.meals[selectedDay]||[];const sum=k=>meals.reduce((a,m)=>a+(Number(m[k])||0),0);
  $("#day-kcal").textContent=sum("kcal");$("#day-protein").textContent=sum("protein")+"g";$("#day-carbs").textContent=sum("carbs")+"g";$("#day-fat").textContent=sum("fat")+"g";
  $("#meal-list").innerHTML=meals.map(m=>`<article class="meal-card"><div class="meal-card-head"><h3>${esc(m.name)}</h3><label class="muted"><input type="checkbox" data-meal-day="${esc(m.id)}" ${m.done?"checked":""}> Hecha</label></div><p>${esc(m.foods)}</p><div class="meal-macros">${m.kcal} kcal · P ${m.protein}g · C ${m.carbs}g · G ${m.fat}g</div></article>`).join("");
}
function renderShopping(){
  const list=data.shopping,done=list.filter(x=>x.done).length;$("#shopping-count").textContent=`${done} / ${list.length}`;$("#shopping-bar").style.width=`${list.length?done/list.length*100:0}%`;$("#shopping-caption").textContent=done===list.length?"¡Todo listo!":`${list.length-done} productos pendientes`;
  const cats=["Proteínas","Frutas y verduras","Cereales","Lácteos","Otros"];
  $("#shopping-list").innerHTML=cats.map(c=>{const items=list.filter(x=>x.category===c);return items.length?`<div class="shopping-category">${c.toUpperCase()}</div>${items.map(p=>`<div class="shopping-item ${p.done?"done":""}"><input type="checkbox" data-shop="${p.id}" ${p.done?"checked":""}><label>${esc(p.name)}</label><small>${esc(p.qty||"")}</small><button data-delete-product="${p.id}" aria-label="Eliminar">×</button></div>`).join("")}`:"";}).join("")||'<p class="muted">Añade tu primer producto.</p>';
}
function renderProgress(){
  const last=data.measurements.at(-1);$("#progress-weight").textContent=last?last.weight+" kg":"— kg";$("#progress-waist").textContent=last?last.waist+" cm":"— cm";
  $("#measurement-history").innerHTML=data.measurements.slice().reverse().slice(0,10).map(m=>`<div class="history-item"><span>${new Date(m.date).toLocaleDateString("es-ES")}</span><b>${m.weight} kg</b><b>${m.waist} cm</b></div>`).join("")||'<p class="muted">Aún no hay mediciones.</p>';
}
function drawChart(canvasId,key,color="#b8f34b"){
  const canvas=$(canvasId),ctx=canvas.getContext("2d"),rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;canvas.width=rect.width*dpr;canvas.height=180*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,rect.width,180);
  const values=data.measurements.map(m=>Number(m[key])).filter(Number.isFinite);if(!values.length){ctx.fillStyle="#8d9a90";ctx.font="12px DM Sans";ctx.fillText("Registra tus medidas para ver la evolución",8,85);return;}
  const min=Math.min(...values)-1,max=Math.max(...values)+1,pts=values.map((v,i)=>({x:12+i*(rect.width-24)/Math.max(1,values.length-1),y:145-(v-min)/(max-min||1)*110}));
  ctx.strokeStyle="#2b382d";ctx.lineWidth=1;for(let i=0;i<4;i++){let y=25+i*36;ctx.beginPath();ctx.moveTo(8,y);ctx.lineTo(rect.width-8,y);ctx.stroke();}
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke();
  pts.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,3.5,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();});
  ctx.fillStyle="#8d9a90";ctx.font="10px DM Sans";ctx.fillText(`${max.toFixed(1)}`,8,14);ctx.fillText(`${min.toFixed(1)}`,8,173);
}
function drawCharts(){drawChart("#weight-chart","weight");drawChart("#waist-chart","waist","#8ed6bd");}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

document.addEventListener("click",e=>{
  const go=e.target.closest("[data-go]");if(go)showPage(go.dataset.go);
  const nav=e.target.closest("[data-page]");if(nav)showPage(nav.dataset.page);
  const rt=e.target.closest("[data-routine]");if(rt){selectedRoutine=Number(rt.dataset.routine);selectedExercise=routines[selectedRoutine].exercises[0];renderTraining();}
  const ex=e.target.closest("[data-exercise]");if(ex){selectedExercise=ex.dataset.exercise;renderTraining();}
  const day=e.target.closest("[data-day]");if(day){selectedDay=day.dataset.day;renderNutrition();}
  const del=e.target.closest("[data-delete-product]");if(del){data.shopping=data.shopping.filter(p=>p.id!==del.dataset.deleteProduct);persist();}
});
document.addEventListener("change",e=>{
  if(e.target.matches("[data-meal-check]")){const d=days[new Date().getDay()===0?6:new Date().getDay()-1];const m=data.meals[d].find(x=>x.id===e.target.dataset.mealCheck);if(m)m.done=e.target.checked;persist();}
  if(e.target.matches("[data-meal-day]")){const m=data.meals[selectedDay].find(x=>x.id===e.target.dataset.mealDay);if(m)m.done=e.target.checked;persist();}
  if(e.target.matches("[data-shop]")){const p=data.shopping.find(x=>x.id===e.target.dataset.shop);if(p)p.done=e.target.checked;persist();}
});
$("#save-exercise").addEventListener("click",()=>{const weights=$$(".set-weight").map(x=>Number(x.value)),reps=$$(".set-reps").map(x=>Number(x.value));const sets=weights.map((w,i)=>({weight:w,reps:reps[i]})).filter(s=>s.weight>0&&s.reps>0);if(!sets.length){toast("Introduce al menos una serie completa.");return;}data.training.push({id:id(),date:new Date().toISOString(),day:`Día ${selectedRoutine+1}`,exercise:selectedExercise,sets});persist();toast("Ejercicio guardado y sincronización programada.");});
$("#add-meal").addEventListener("click",()=>{const name=prompt("Nombre de la comida:");if(!name)return;const foods=prompt("Alimentos y cantidades:")||"";const kcal=Number(prompt("Calorías totales:")||0);const protein=Number(prompt("Proteínas (g):")||0);const carbs=Number(prompt("Hidratos (g):")||0);const fat=Number(prompt("Grasas (g):")||0);data.meals[selectedDay].push({id:id(),name,foods,kcal,protein,carbs,fat,done:false});persist();});
$("#add-product-form").addEventListener("submit",e=>{e.preventDefault();const name=$("#product-name").value.trim();if(!name)return;data.shopping.push({id:id(),name,qty:$("#product-qty").value.trim(),category:$("#product-category").value,done:false});e.target.reset();persist();toast("Producto añadido.");});
$("#progress-form").addEventListener("submit",e=>{e.preventDefault();const weight=Number($("#weight-input").value),waist=Number($("#waist-input").value);if(weight<=0||waist<=0)return;data.measurements.push({id:id(),date:new Date().toISOString(),weight,waist});e.target.reset();persist();drawCharts();toast("Medición guardada.");});
$("#account-btn").addEventListener("click",()=>{if(user){$("#account-email").textContent=user.email;$("#account-dialog").showModal();}else showAuth(true);});
$("#sync-now").addEventListener("click",syncToCloud);
$("#logout-btn").addEventListener("click",async()=>{if(supabase)await supabase.auth.signOut();user=null;$("#account-dialog").close();showAuth(true);});
async function authAction(type){
  if(!supabase){$("#auth-message").textContent="Primero configura SUPABASE_URL y SUPABASE_ANON_KEY en app.js. Consulta README.md.";return;}
  const email=$("#auth-email").value.trim(),password=$("#auth-password").value;
  if(!email||password.length<8){$("#auth-message").textContent="Introduce un correo válido y una contraseña de al menos 8 caracteres.";return;}
  $("#auth-message").textContent="Procesando…";
  const result=type==="signup"?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});
  if(result.error){$("#auth-message").textContent=result.error.message;return;}
  if(type==="signup"&&!result.data.session){$("#auth-message").textContent="Cuenta creada. Revisa tu correo para confirmar la dirección y después inicia sesión.";return;}
  user=result.data.user;await enterApp();
}
$("#login-btn").addEventListener("click",()=>authAction("login"));
$("#signup-btn").addEventListener("click",()=>authAction("signup"));
async function enterApp(){showAuth(false);$("#account-email").textContent=user?.email||"Cuenta FIT TRACK";await loadCloud();}
window.addEventListener("online",()=>{if(user)syncToCloud();});
window.addEventListener("resize",()=>{if($("#page-progress").classList.contains("active"))drawCharts();});
loadLocal();render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error));
if(supabase){supabase.auth.getSession().then(async({data:{session}})=>{if(session){user=session.user;await enterApp();}else showAuth(true);});}else{showAuth(true);$("#auth-message").textContent="Modo de demostración local. Configura Supabase para activar cuentas y sincronización en la nube.";}
