import {createAuthenticator} from "./firebase-auth.mjs";
export async function firebaseRuntime({auth,database,establishment="sekhmet-rochefort",refreshMs=5000}){
 if(!/^[a-z0-9-]{1,80}$/.test(establishment))throw Error("Invalid establishment");
 const authenticate=createAuthenticator(auth);let settings=null,last=0;
 async function refresh(){try{const snapshot=await database.ref("establishments/"+establishment+"/settings").get();settings=snapshot.val();last=Date.now();}catch(e){settings=null;throw e;}}
 await refresh();
 const timer=setInterval(()=>refresh().catch(()=>{}),refreshMs);timer.unref?.();
 return {authenticate,getSettings(){return Date.now()-last<=refreshMs*3?settings:null;},close(){clearInterval(timer);}};
}
export async function connectFirebase(establishment){const {initializeApp,applicationDefault}=await import("firebase-admin/app");const {getAuth}=await import("firebase-admin/auth");const {getDatabase}=await import("firebase-admin/database");const app=initializeApp({credential:applicationDefault(),projectId:"quizplanet-6cc60",databaseURL:process.env.QP_DATABASE_URL});return firebaseRuntime({auth:getAuth(app),database:getDatabase(app),establishment});}
