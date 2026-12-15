// Inputs come from server configuration, verified auth and the stored room.
// A room code selects a room. It never authenticates the platform owner.
export function roomAccess({ownerUid,venueId}){
  if(typeof ownerUid!=="string"||!ownerUid.trim()||!venueId)throw Error("Missing venue owner");
  return function authorize(uid,action,game,onsite=false){
    if(typeof uid!=="string"||!uid.trim())return false;
    if(action==="create")return uid===ownerUid||onsite===true;
    if(!game)return false;
    const host=uid===game.owner;
    const remote=game.owner===ownerUid&&game.inviteVenue===venueId;
    const member=Object.hasOwn(game.players,uid);
    if(action==="invite")return remote&&host&&game.phase==="lobby";
    if(!remote&&onsite!==true)return false;
    switch(action){
      case "join":return game.phase==="lobby";
      case "start":return host&&game.phase==="lobby";
      case "liveState":return member;
      case "answer":case "vote":case "clue":return member&&game.phase!=="finished";
      default:return false;
    }
  };
}
