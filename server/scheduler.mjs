// Runtime scheduler; start only in a trusted server process.
export function createScheduler({controller,store,clock=Date.now,onError=console.error,interval=500}){
 const codes=new Set();let timer=null;
 function step(){for(const code of codes){try{controller.tick(code);const r=store.read(code);if(!r||r.game.phase==="finished")codes.delete(code);}catch(e){onError(e);}}store.sweep(clock());}
 return {track(code){codes.add(code);},step,start(){if(timer===null)timer=setInterval(step,interval);},stop(){if(timer!==null)clearInterval(timer);timer=null;}};
}
