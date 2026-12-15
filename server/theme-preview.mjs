// Private standalone preview. Never serve the editor from the guest router.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export async function previewPage(){
  const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
  const [template,css,editor]=await Promise.all(['bar.html','venue.css','js/theme-editor.mjs'].map(read));
  const page=template.split('<div class="access">')[0]
    .replace('<link rel="stylesheet" href="/venue.css">',()=>'<style>'+css+'</style>')
    .replace('<!--palette-->','')
    .replace(/<a href="[^"]+" aria-label="Jouer[^>]+>Jouer <span aria-hidden="true">→<\/span><\/a>/g,
      '<button type="button" disabled>Jouer</button>');
  return page+'<details class="customize" open></details></main>\n<script>\n'+
    editor.replace('export function themeEditor','function themeEditor')+
    "\nthemeEditor(document.querySelector('.customize'));\n</script></html>";
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  process.stdout.write(await previewPage());
