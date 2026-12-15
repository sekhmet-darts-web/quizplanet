import {menuLink} from './venue-access.mjs';
import {inviteImage} from './room-invite.mjs';
import {themeRenderer} from './bar-theme.mjs';
import {readFile} from 'node:fs/promises';
import {comptoirHttp} from './comptoir-http.mjs';
import {partyHttp} from './party-http.mjs';
import {RoomStore} from './room-store.mjs';

const assets=new Set([
  '/venue.css','/bar.html','/comptoir.html','/ambiance.html',
  '/js/bar-auth.mjs','/js/ambiance.mjs','/js/ambiance-nouveaux.mjs','/js/comptoir-mobile.mjs'
]);

// Only the web SDK's public options. Never serialize the Admin config.
function webConfig(config){
  const fields=['apiKey','authDomain','projectId','appId'];
  if(config?.projectId!=='quizplanet-6cc60'||
    fields.some(key=>typeof config[key]!=='string'||!config[key].trim()))return null;
  return JSON.stringify(Object.fromEntries(fields.map(key=>[key,config[key]])));
}

// A public menu link never contains credentials or a room code.
function printMenu(render,url){
  const image=inviteImage(url);
  return render(`<!doctype html>
<html lang="fr" data-egypt="true">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Les jeux du bar · Affichette</title>
<style>
:root{color-scheme:light}
body{margin:0;color:#14242a;text-align:center;font:17px/1.45 system-ui}
main{width:min(90%,105mm);margin:8mm auto;border:2px solid var(--panel);border-radius:5mm;break-inside:avoid;overflow-wrap:anywhere}
header{background:var(--panel);color:var(--gold);padding:6mm 4mm;border-radius:4mm 4mm 0 0}
[data-venue]{display:block;font:2rem Georgia,serif;letter-spacing:.1em;text-transform:uppercase}
[data-city]{color:var(--jade);letter-spacing:.18em;text-transform:uppercase}
h1{font:1.75rem Georgia,serif;margin:6mm 0 0}
img{display:block;width:min(78%,72mm);margin:auto}
p{margin:3mm 6mm}a{color:inherit;font-size:.8rem}footer{margin:4mm}
@media print{header{background:white;color:black;border-bottom:1px solid black}[data-city]{color:black}}
</style>
<!--palette-->
<main>
<header><span data-venue>Sekhmet</span><span data-city>Rochefort</span></header>
<h1>On joue à quoi ?</h1>
<p>Connectez-vous au Wi-Fi du bar et scannez pour choisir un jeu.</p>
<img alt="QR code du menu" src="${image}">
<p>Créez une table ou rejoignez vos amis avec leur code à six chiffres.</p>
<footer><a href="${url}">${url}</a></footer>
</main></html>`);
}

// One instance per venue, direct peer connection. The default room stores
// are process-local and do not survive a restart.
export function barHttp({adminAuth,access,wifiIPs=[],publicOrigin,store=new RoomStore(),firebaseConfig,venueTheme}){
  if(typeof access?.venueId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(access.venueId))
    throw Error('Établissement invalide');
  const menu='/bar/'+access.venueId;
  const config=webConfig(firebaseConfig);
  const render=themeRenderer(venueTheme);
  const party=partyHttp({adminAuth,access,wifiIPs,publicOrigin});
  const comptoir=comptoirHttp({adminAuth,access,wifiIPs,publicOrigin,store});
  const publicMenu=publicOrigin&&menuLink(publicOrigin,access.venueId);
  let poster;
  return async function handle(req,res){
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Cache-Control','private, no-store');
    function send(status,data='',type='text/plain'){
      res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});
      res.end(data);
    }
    try{
      if(req.url==='/api/party')return await party(req,res);
      if(req.url==='/api/comptoir')return await comptoir(req,res);
      const path=req.url.split('?',1)[0];
      const file=path==='/'||path===menu?'/bar.html':path;
      const print=file===menu+'/qr';
      if(!print&&file!=='/api/client-config'&&!assets.has(file))return send(404);
      if(req.method!=='GET'&&req.method!=='HEAD'){
        res.setHeader('Allow','GET, HEAD');
        return send(405);
      }
      if(print){
        if(!publicMenu)return send(503,'Origine publique non configurée.');
        if(Buffer.byteLength(publicMenu)>78)return send(422,'Adresse du menu trop longue pour ce QR code.');
        res.setHeader('Content-Security-Policy',"default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
        poster??=printMenu(render,publicMenu);
        return send(200,poster,'text/html');
      }
      if(file==='/api/client-config')return send(config?200:503,config??'{}','application/json');
      const data=await readFile(new URL('..'+file,import.meta.url));
      if(file.endsWith('.html'))return send(200,render(data.toString('utf8')),'text/html');
      send(200,data,file.endsWith('.css')?'text/css':'text/javascript');
    }catch{
      if(res.headersSent)res.destroy();
      else send(500);
    }
  };
}
