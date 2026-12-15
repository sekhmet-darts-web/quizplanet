// Local preview only. Export the JSON value, never a shell command.
export function themeEditor(root){
  const defaults={name:'Sekhmet',city:'Rochefort',background:'#081921',panel:'#102B34',
    gold:'#F3CA7A',jade:'#71DBCB',egypt:true};
  const page=root.ownerDocument??document;
  const html=page.documentElement;
  const colors={background:'bg',panel:'panel',gold:'gold',jade:'jade'};
  const fields={};
  function el(tag,text,parent=root){
    const node=page.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  }
  root.replaceChildren();
  el('summary','Personnaliser le lieu');
  el('p','Aperçu sur cet appareil. Fermer la page efface les modifications.');
  function field(key,label,type){
    const input=el('input','',el('label',label));
    input.type=type;
    input.name=key;
    input.autocomplete='off';
    if(type==='text')input.maxLength=80;
    input.oninput=preview;
    fields[key]=input;
  }
  field('name','Établissement','text');
  field('city','Ville','text');
  field('background','Fond','color');
  field('panel','Cartes','color');
  field('gold','Couleur principale','color');
  field('jade','Couleur secondaire','color');
  field('egypt','Motif égyptien','checkbox');
  const reset=el('button','Réinitialiser');
  reset.type='button';
  reset.className='alt';
  const json=el('textarea','',el('label','Valeur de BAR_THEME_JSON'));
  json.rows=4;
  json.readOnly=true;
  const copy=el('button','Copier le JSON');
  copy.type='button';
  const status=el('p','');
  status.role='status';
  // Mirror the server limits so invalid themes cannot be exported.
  function luminance(color){
    const [r,g,b]=color.slice(1).match(/../g).map(hex=>{
      const v=parseInt(hex,16)/255;
      return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;
    });
    return 0.2126*r+0.7152*g+0.0722*b;
  }
  function preview(){
    const theme={name:fields.name.value.trim(),city:fields.city.value.trim()};
    for(const key of Object.keys(colors))theme[key]=fields[key].value.toUpperCase();
    theme.egypt=fields.egypt.checked;
    json.value='';
    copy.disabled=true;
    if([theme.name,theme.city].some(s=>!s||s.length>80||/[\u0000-\u001f\u007f]/u.test(s))){
      status.textContent='Renseigne le nom et la ville avec 1 à 80 caractères.';
      return;
    }
    if(Object.keys(colors).some(key=>!/^#[0-9A-F]{6}$/.test(theme[key]))){
      status.textContent='Choisis une couleur valide pour chaque élément.';
      return;
    }
    const dark=Math.max(luminance(theme.background),luminance(theme.panel));
    const light=Math.min(luminance(theme.gold),luminance(theme.jade));
    if(dark>0.15||light<0.4||(light+0.05)/(dark+0.05)<4.5){
      status.textContent='Contraste insuffisant. Assombris le fond et les cartes ou éclaircis les deux couleurs.';
      return;
    }
    for(const [key,css] of Object.entries(colors))html.style.setProperty('--'+css,theme[key]);
    html.dataset.egypt=String(theme.egypt);
    for(const node of page.querySelectorAll('span[data-venue]'))node.textContent=theme.name;
    for(const node of page.querySelectorAll('span[data-city]'))node.textContent=theme.city;
    json.value=JSON.stringify(theme);
    copy.disabled=false;
    status.textContent='';
  }
  reset.onclick=()=>{
    for(const [key,input] of Object.entries(fields)){
      if(key==='egypt')input.checked=defaults[key];
      else input.value=defaults[key];
    }
    preview();
  };
  copy.onclick=async()=>{
    const value=json.value;
    if(!value)return;
    try{
      await page.defaultView.navigator.clipboard.writeText(value);
      if(json.value===value)status.textContent='JSON copié.';
    }catch{
      if(json.value!==value)return;
      json.focus();
      json.select();
      status.textContent='Copie le texte sélectionné avec le menu de ton appareil.';
    }
  };
  reset.onclick();
}
