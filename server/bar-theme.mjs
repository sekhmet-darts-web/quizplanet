const defaults={
  name:'Sekhmet',city:'Rochefort',background:'#081921',panel:'#102B34',
  gold:'#F3CA7A',jade:'#71DBCB',egypt:true
};

function luminance(color){
  if(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color))throw Error('Couleur du thème invalide');
  const [r,g,b]=color.slice(1).match(/../g).map(hex=>{
    const v=parseInt(hex,16)/255;
    return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;
  });
  return 0.2126*r+0.7152*g+0.0722*b;
}

export function barTheme(input={}){
  if(!input||typeof input!=='object'||Array.isArray(input)||
    Object.keys(input).some(k=>!Object.hasOwn(defaults,k)))throw Error('Thème du bar invalide');
  const theme={...defaults,...input};
  for(const field of ['name','city']){
    const value=theme[field];
    if(typeof value!=='string'||!value.trim()||value.length>80||/[\x00-\x1f\x7f]/.test(value))
      throw Error('Libellé du bar invalide');
    theme[field]=value.trim();
  }
  if(typeof theme.egypt!=='boolean')throw Error('Décoration du bar invalide');
  const dark=Math.max(luminance(theme.background),luminance(theme.panel));
  const light=Math.min(luminance(theme.gold),luminance(theme.jade));
  if(dark>0.15||light<0.4||(light+0.05)/(dark+0.05)<4.5)
    throw Error('Fonds sombres et accents clairs contrastés requis');
  return Object.freeze(theme);
}

export function parseBarTheme(json){
  if(json===undefined)return barTheme();
  try{return barTheme(JSON.parse(json));}
  catch{throw Error('BAR_THEME_JSON invalide');}
}

function escape(text){
  return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#39;');
}

// Compile only trusted HTML templates. Names go exclusively in text nodes.
export function themeRenderer(input){
  const {name,city,background,panel,gold,jade,egypt}=barTheme(input);
  const css='<style>:root{--bg:'+background+';--panel:'+panel+';--gold:'+gold+';--jade:'+jade+'}</style>';
  return html=>html
    .replace('<html lang="fr" data-egypt="true">','<html lang="fr" data-egypt="'+egypt+'">')
    .replace('<!--palette-->',css)
    .replaceAll('<span data-venue>Sekhmet</span>',()=>'<span data-venue>'+escape(name)+'</span>')
    .replaceAll('<span data-city>Rochefort</span>',()=>'<span data-city>'+escape(city)+'</span>');
}
