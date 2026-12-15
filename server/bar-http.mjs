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
      if(file!=='/api/client-config'&&!assets.has(file))return send(404);
      if(req.method!=='GET'&&req.method!=='HEAD'){
        res.setHeader('Allow','GET, HEAD');
        return send(405);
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
