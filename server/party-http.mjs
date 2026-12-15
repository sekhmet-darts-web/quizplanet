import {createAuthenticator} from './firebase-auth.mjs';
import {rateLimiter} from './rate-limit.mjs';
import {venueSession} from './venue-access.mjs';
import {partyRooms} from './party-rooms.mjs';

// Direct connections only. Never allow a proxy address as venue Wi-Fi.
export function partyHttp({adminAuth,wifiIPs=[],access,clock=Date.now}){
  const authenticate=createAuthenticator(adminAuth);
  const api=partyRooms({access,clock});
  const traffic=rateLimiter({limit:180,clock});
  return async function handle(req,res){
    function send(status,data={}){
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'});
      res.end(JSON.stringify(data));
    }
    if(req.url!=='/api/party')return send(404);
    if(req.method!=='POST')return send(405);
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return send(415);
    if(Number(req.headers['content-length'])>2048)return send(413);
    let uid;
    try{({uid}=await authenticate(req.headers.authorization));}catch{return send(401);}
    if(!traffic.allow(uid))return send(429);
    let body;
    try{
      const chunks=[];
      let bytes=0;
      for await(const chunk of req){
        bytes+=chunk.length;
        if(bytes>2048)return send(413);
        chunks.push(chunk);
      }
      body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    }catch{return send(400);}
    const {type,kind,code,name,round,index,story,trueStory,guess}=body??{};
    if(!['create','join','start','liveState','choix','vote','story','suite'].includes(type))return send(400);
    if(type!=='create'&&(typeof code!=='string'||!/^\d{6}$/.test(code)))return send(400);
    try{
      const session=venueSession({venueId:access.venueId,sessionId:uid,wifiIPs,ttlMs:1000,clock});
      const onsite=session.check({peerIP:req.socket.remoteAddress});
      if(type==='create')return send(201,api.create(uid,kind,name,onsite));
      return send(200,api.act(code,uid,{type,name,round,index,story,trueStory,guess},onsite));
    }catch{return send(403);}
  };
}
