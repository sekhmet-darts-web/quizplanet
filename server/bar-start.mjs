import {parseBarTheme} from './bar-theme.mjs';
import {createServer} from 'node:https';
import {readFile} from 'node:fs/promises';
import {isIP} from 'node:net';
import {pathToFileURL} from 'node:url';
import {barHttp} from './bar-http.mjs';

export function barSettings(env){
  function required(key){
    const value=env[key]?.trim();
    if(!value)throw Error('Variable manquante '+key);
    return value;
  }
  const port=Number(env.PORT??8443);
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT invalide');
  const publicOrigin=required('BAR_PUBLIC_ORIGIN');
  let url;
  try{url=new URL(publicOrigin);}catch{throw Error('Origine invalide');}
  if(url.protocol!=='https:'||url.href!==url.origin+'/')throw Error('Origine HTTPS simple requise');
  const configured=env.BAR_WIFI_IPS?.trim()?env.BAR_WIFI_IPS.split(',').map(s=>s.trim()):[];
  if(!configured.every(ip=>isIP(ip)))throw Error('BAR_WIFI_IPS invalide');
  // A dual-stack Node listener reports IPv4 peers as mapped IPv6 addresses.
  const wifiIPs=configured.flatMap(ip=>isIP(ip)===4?[ip,'::ffff:'+ip]:[ip]);
  const access={ownerUid:required('BAR_OWNER_UID'),venueId:required('BAR_VENUE_ID')};
  if(!/^[a-zA-Z0-9_-]{1,80}$/.test(access.venueId))throw Error('BAR_VENUE_ID invalide');
  const firebaseConfig={projectId:'quizplanet-6cc60',authDomain:'quizplanet-6cc60.firebaseapp.com',
    apiKey:required('FIREBASE_WEB_API_KEY'),appId:required('FIREBASE_WEB_APP_ID')};
  return {port,keyPath:required('BAR_TLS_KEY'),certPath:required('BAR_TLS_CERT'),
    options:{access,wifiIPs,quizPlayerUrl:env.BAR_QUIZ_PLAYER_URL?.trim(),publicOrigin:url.origin,firebaseConfig,venueTheme:parseBarTheme(env.BAR_THEME_JSON)}};
}

// Run directly with node server/bar-start.mjs. Use direct IPv4 connections
// for IPv4 allowlists. No forwarded header or plain HTTP fallback.
async function start(){
  const {port,keyPath,certPath,options}=barSettings(process.env);
  const [key,cert]=await Promise.all([readFile(keyPath),readFile(certPath)]);
  const {applicationDefault,initializeApp}=await import('firebase-admin/app');
  const {getAuth}=await import('firebase-admin/auth');
  const app=initializeApp({credential:applicationDefault(),projectId:options.firebaseConfig.projectId});
  const handle=barHttp({...options,adminAuth:getAuth(app)});
  const server=createServer({key,cert},handle);
  server.on('error',()=>{console.error('Écoute HTTPS impossible');process.exitCode=1;});
  server.listen(port,()=>console.log('Menu HTTPS /bar/'+options.access.venueId+' (port '+port+')'));
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  start().catch(error=>{
    console.error('Démarrage refusé. Vérifier la configuration, les certificats et Firebase Admin.',
      error.code??'');
    process.exitCode=1;
  });
}
