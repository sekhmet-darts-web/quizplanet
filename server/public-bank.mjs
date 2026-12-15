import {readFile} from "node:fs/promises";

// Browser modules must also load on Node versions treating .js as CommonJS.
async function moduleUrl(file, imports={}){
  let source=await readFile(new URL("../js/"+file,import.meta.url),"utf8");
  for(const [name,url] of Object.entries(imports))source=source.replace("./"+name,url);
  return "data:text/javascript;base64,"+Buffer.from(source).toString("base64");
}

export async function loadPublicBank(){
  const bankUrl=await moduleUrl("questions-v2.js");
  const imports={"questions-v2.js":bankUrl};
  const catalogUrl=await moduleUrl("question-catalog.js",imports);
  const reviewUrl=await moduleUrl("question-review.js",{...imports,"question-catalog.js":catalogUrl});
  const {bank,difficulty}=await import(bankUrl);
  const {activeCategoryIndices}=await import(catalogUrl);
  const {reviewFor}=await import(reviewUrl);

  // Keep old IDs readable for persisted rooms. Only active IDs enter new draws.
  const questions=Object.fromEntries(bank.map(([text,options,correct],i)=>{
    const question={text,options,correct,level:difficulty[i]};
    const review=reviewFor(i);
    if(review?.status==="verified")question.review=review;
    return [String(i),question];
  }));
  const catalog=Object.entries(activeCategoryIndices).flatMap(([category,ids])=>
    ids.map(i=>({id:String(i),category,level:difficulty[i]})));
  return {questions,catalog};
}
