import {createAuthenticator} from './firebase-auth.mjs';
import {rateLimiter} from './rate-limit.mjs';
import {comptoirRooms} from './comptoir-rooms.mjs';
import {venueSession} from './venue-access.mjs';

async function payload(req){
  let bytes=0;
  const chunks=[];
  for await(const chunk of req){
    bytes+=chunk.length;
    if(bytes>2048)throw Error('Taille');
    chunks.push(chunk);
  }
  const value=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if(!value || typeof value!=='object' || Array.isArray(value))throw Error('Format');
  return value;
}

// One instance per venue, direct connection only. Never list a proxy's IP
// as venue Wi-Fi. Each request gets a fresh network check. No TV endpoint.
export function comptoirHttp({adminAuth,wifiIPs=[],...config}){
  const authenticate=createAuthenticator(adminAuth);
  const rooms=comptoirRooms(config);
  const venueId=config.access.venueId;
  const traffic=rateLimiter({limit:180});
  const attempts=rateLimiter({limit:10});
  return async function handle(req,res){
    function send(status,data={}){
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'});
      res.end(JSON.stringify(data));
    }
    if(req.url!=='/api/comptoir')return send(404);
    if(req.method!=='POST')return send(405);
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return send(415);
    if(Number(req.headers['content-length'])>2048)return send(413);
    let uid;
    try{({uid}=await authenticate(req.headers.authorization));}
    catch{return send(401);}
    if(!traffic.allow(uid))return send(429);
    let body;
    try{body=await payload(req);}catch{return send(400);}
    const {type,code,name,seconds,tipsy,roundNumber,turn,ballot,target}=body;
    if(!['create','join','start','liveState','clue','vote'].includes(type))return send(400);
    if(type!=='create' && (typeof code!=='string'||!/^\d{6}$/.test(code)))return send(400);
    if(type==='join'&&!attempts.allow(uid))return send(429);
    try{
      const session=venueSession({venueId,sessionId:uid,wifiIPs,ttlMs:1000});
      const onsite=session.check({peerIP:req.socket.remoteAddress});
      if(type==='create')return send(201,rooms.create(uid,name,onsite));
      if(type!=='join'){
        // Verify membership before advancing timers on a mobile poll.
        rooms.read(code,uid,onsite);
        rooms.tick(code);
        if(type==='liveState')return send(200,rooms.read(code,uid,onsite));
      }
      return send(200,rooms.act(code,uid,{type,name,seconds,tipsy,roundNumber,turn,ballot,target},onsite));
    }catch{
      // Do not distinguish a missing room from a private one.
      return send(403);
    }
  };
}
