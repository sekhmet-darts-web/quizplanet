import {db} from "./firebase-config.js";
import {loginAdmin,logout,watchAuth,isAdmin,getAuthError} from "./auth.js";
import {GAMES,getDefaultGames,isSilentMode} from "./games.js";
import {ref,get,update} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";
const $=id=>document.getElementById(id);
const path=ref(db,"establishments/sekhmet-rochefort/settings");
const defaults={name:"Sekhmet Rochefort",mode:"private",games:getDefaultGames(),silentMode:false,silentUntil:0,minimumPlayers:2,maximumDuration:20,approvalRequired:false};
let settings=defaults, generation=0, ready=false;
const status=t=>{$("status").textContent=t;};
function render(){
 $("establishment-name").value=settings.name;
 document.querySelectorAll('input[name="mode"]').forEach(e=>e.checked=e.value===settings.mode);
 $("games-list").replaceChildren(...GAMES.map(g=>{
 const label=document.createElement("label");label.className="switch-row";
 const span=document.createElement("span");span.textContent=g.icon+" "+g.name+(!g.available?" (à venir)":"");
 const input=document.createElement("input");input.type="checkbox";input.dataset.game=g.id;input.checked=settings.games[g.id]===true;
 label.append(span,input);return label;
 }));
 $("silent-mode").checked=isSilentMode(settings);
 $("restriction-duration").value="keep";
 $("restriction-info").textContent=isSilentMode(settings)?(settings.silentUntil?"Jusqu’au "+new Date(settings.silentUntil).toLocaleString("fr-FR"):"Jusqu’à réactivation manuelle"):"Aucune restriction sonore active.";
 $("minimum-players").value=settings.minimumPlayers;
 $("maximum-duration").value=settings.maximumDuration;
 $("approval-required").checked=settings.approvalRequired;
}
$("login-form").addEventListener("submit",async e=>{e.preventDefault();try{await loginAdmin($("email").value,$("password").value);$("password").value="";}catch(err){status(getAuthError(err));}});
$("logout-button").addEventListener("click",async()=>{try{await logout();}catch(err){status(getAuthError(err));}});
watchAuth(async user=>{
 const token=++generation;ready=false;
 $("dashboard").hidden=true;$("login-panel").hidden=isAdmin(user);
 if(!isAdmin(user)){status("Connectez-vous pour administrer QuizPlanet.");return;}
 status("Chargement des paramètres...");
 try{const snap=await get(path);if(token!==generation)return;
 const data=snap.val()||{};settings={...defaults,...data,games:{...defaults.games,...data.games}};
 render();$("account-email").textContent=user.email||"";$("dashboard").hidden=false;ready=true;status("Administration connectée.");
 }catch(err){if(token===generation){status("Lecture impossible : "+err.message);$("login-panel").hidden=false;}}
});
$("settings-form").addEventListener("submit",async e=>{
 e.preventDefault();if(!ready||!isAdmin())return;
 const button=$("save-button");button.disabled=true;
 const silent=$("silent-mode").checked,duration=$("restriction-duration").value;
 const next={name:$("establishment-name").value.trim(),mode:document.querySelector('input[name="mode"]:checked')?.value||"private",games:Object.fromEntries([...document.querySelectorAll("[data-game]")].map(x=>[x.dataset.game,x.checked])),silentMode:silent,silentUntil:!silent?0:duration==="keep"?(isSilentMode(settings)?settings.silentUntil:0):Number(duration)===0?0:Date.now()+Number(duration)*60000,minimumPlayers:Number($("minimum-players").value),maximumDuration:Number($("maximum-duration").value),approvalRequired:$("approval-required").checked};
 try{if(!next.name)throw new Error("Nom obligatoire.");await update(path,next);settings=next;render();status("Paramètres enregistrés.");}catch(err){status("Enregistrement impossible : "+err.message);}finally{button.disabled=false;}
});
