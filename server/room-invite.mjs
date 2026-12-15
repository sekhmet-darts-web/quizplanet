// Fixed QR version 4-L, byte mode, one RS block, mask 0.
// No external QR service receives the private invitation.
export function roomLink(origin,code){
  const u=new URL(origin);
  if(u.protocol!=="https:" || u.username || u.password || !/^[0-9]{6}$/.test(code))
    throw Error("Invalid invitation");
  return u.origin+"/?room="+code;
}

function multiply(a,b){
  let product=0;
  while(b){
    if(b&1)product^=a;
    a=(a<<1)^((a&128)?0x11d:0);
    b>>=1;
  }
  return product;
}

function encode(url){
  const bytes=Buffer.from(url);
  if(bytes.length>78)throw Error("Invitation too long");
  const data=[64|(bytes.length>>4)];
  let carry=bytes.length<<4;
  for(const byte of bytes){
    data.push((carry&255)|(byte>>4));
    carry=byte<<4;
  }
  data.push(carry&255);
  for(let i=0;data.length<80;i++)data.push(i%2?17:236);
  let generator=[1],root=1;
  for(let i=0;i<20;i++){
    const next=[...generator,0];
    generator.forEach((v,j)=>next[j+1]^=multiply(v,root));
    generator=next;
    root=multiply(root,2);
  }
  const work=data.concat(Array(20).fill(0));
  for(let i=0;i<80;i++){
    const lead=work[i];
    generator.forEach((v,j)=>work[i+j]^=multiply(lead,v));
  }
  return data.concat(work.slice(80));
}

export function inviteMatrix(url){
  const words=encode(url);
  const m=Array.from({length:33},()=>Array(33).fill(null));
  for(let i=0;i<33;i++)m[6][i]=m[i][6]=i%2===0;
  for(const [x,y] of [[3,3],[29,3],[3,29],[26,26]]){
    const small=x===26;
    const r=small?2:4;
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const d=Math.max(Math.abs(i),Math.abs(j));
      if(m[y+i]&&x+j>=0&&x+j<33)m[y+i][x+j]=small?d!==1:d!==2&&d!==4;
    }
  }
  const format=i=>Boolean((0x77c4>>i)&1);
  for(let i=0;i<15;i++){
    if(i<8)m[i<6?i:i+1][8]=m[8][32-i]=format(i);
    else m[8][i===8?7:14-i]=m[18+i][8]=format(i);
  }
  m[25][8]=true;
  let bit=0,up=true;
  for(let x=32;x>0;x-=2){
    if(x===6)x--;
    for(let k=0;k<33;k++){
      const y=up?32-k:k;
      for(const col of [x,x-1]){
        if(m[y][col]!==null)continue;
        const value=(words[bit>>3]>>(7-bit%8))&1;
        m[y][col]=Boolean(value^((col+y)%2===0));
        bit++;
      }
    }
    up=!up;
  }
  return m;
}

export function inviteImage(url){
  let path="";
  inviteMatrix(url).forEach((row,y)=>row.forEach((dark,x)=>{
    if(dark)path+="M"+(x+4)+" "+(y+4)+"h1v1h-1z";
  }));
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 41" shape-rendering="crispEdges"><rect width="41" height="41" fill="white"/><path d="'+path+'"/></svg>';
  return "data:image/svg+xml;base64,"+Buffer.from(svg).toString("base64");
}
