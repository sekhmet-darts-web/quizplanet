// Display the player's spelling and emoji. Ignore invisible differences
// only when comparing seats at the same table.
function seatKey(value){
  return value.normalize('NFKC').replace(/[\p{Default_Ignorable_Code_Point}\p{Cf}\u2800]/gu,'')
    .replace(/\s+/gu,' ').trim().toLowerCase().normalize('NFC');
}

export function playerName(value,uid,players){
  if(typeof value!=='string'||value.trim().length>30||/[\p{Bidi_Control}\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/u.test(value))
    throw Error('Pseudo invalide');
  const name=value.trim().normalize('NFC');
  const key=seatKey(name);
  if(name.length>30||!/[^\s\p{M}]/u.test(key))throw Error('Pseudo invalide');
  if(players.some(p=>p.uid!==uid&&seatKey(p.name)===key))throw Error('Pseudo déjà pris');
  return name;
}
