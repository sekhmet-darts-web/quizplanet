import {rotationPreview} from "./rotation.mjs";
const normalize=s=>s.normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("fr");
export function replaceQuestions(catalog,records,replacements,now){
 const eligible=new Set(rotationPreview(catalog,records,now).flatMap(g=>g.candidates.map(q=>q.id)));
 const ids=new Set(catalog.map(q=>q.id)),texts=new Set(catalog.filter(q=>typeof q.text==="string").map(q=>normalize(q.text))),retired=new Set(),added=[];
 for(const {oldId,question:q} of replacements){
 const old=catalog.find(x=>x.id===oldId);
 if(!eligible.has(oldId)||retired.has(oldId)||!old||old.archived)throw Error("Question not eligible");
 if(typeof q.id!=="string"||!q.id.trim()||ids.has(q.id)||q.category!==old.category||q.level!==old.level)throw Error("Invalid replacement identity");
 if(typeof q.text!=="string"||!q.text.trim()||texts.has(normalize(q.text))||!Array.isArray(q.options)||q.options.length!==4||q.options.some(x=>typeof x!=="string"||!x.trim())||new Set(q.options.map(normalize)).size!==4||!Number.isInteger(q.correct)||q.correct<0||q.correct>3||!q.source||!q.explanation||q.reviewed!==true)throw Error("Question requires review");
 retired.add(oldId);ids.add(q.id);texts.add(normalize(q.text));added.push({...q,archived:false,publishedAt:now});
 }
 return [...catalog.map(q=>retired.has(q.id)?{...q,archived:true,archivedAt:now}:q),...added];
}
