// Stable question IDs. Missing records are pending, never verified.
import {bank} from "./questions-v2.js";
import {activeIds} from "./question-catalog.js";
export const reviews=Object.freeze({
344:{"status":"verified","source":"https://european-union.europa.eu/principles-countries-history/eu-countries/slovenia_en","explanation":"Ljubljana est la capitale de la Slovénie, entrée dans l’Union européenne le 1er mai 2004.","checkedAt":"2026-12-14"},
589:{"status":"verified","source":"https://www.aboutswitzerland.eda.admin.ch/fr/systeme-politique","explanation":"Le Conseil fédéral se réunit au Palais fédéral à Berne. Cette ville tient lieu de capitale sans en avoir le statut juridique.","checkedAt":"2026-12-14"},
590:{"status":"verified","source":"https://www.slovenia.info/fr/destinations/regions-touristiques/slovenie-alpine/bled","explanation":"La pletna est une embarcation à rames du lac de Bled. Une fois sur l’île, il reste 99 marches à gravir pour rejoindre l’église.","checkedAt":"2026-12-14"},
0:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Lisbonne est la capitale portugaise. Porto est aussi une ville du Portugal, ce qui en fait le piège du jeu.","checkedAt":"2026-12-14"},
4:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"Fe désigne le fer, élément 26. La lettre F seule est réservée au fluor.","checkedAt":"2026-12-14"},
5:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Kyoto et Tokyo sont deux villes distinctes du Japon. Seule Tokyo en est la capitale actuelle.","checkedAt":"2026-12-14"},
10:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Bruxelles est la capitale de la Belgique. Liège et Anvers figurent aussi parmi les villes belges.","checkedAt":"2026-12-14"},
12:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Oslo est la capitale de la Norvège. Pour la Suède, il aurait fallu répondre Stockholm.","checkedAt":"2026-12-14"},
15:{"status":"verified","source":"https://science.nasa.gov/earth/facts/","explanation":"Près du sol, l’air terrestre contient environ 78 % de diazote et 21 % de dioxygène.","checkedAt":"2026-12-14"},
18:{"status":"verified","source":"https://science.nasa.gov/moon/facts/","explanation":"La Lune est le seul satellite naturel permanent de la Terre. Sa distance moyenne est proche de 385 000 km.","checkedAt":"2026-12-14"},
19:{"status":"verified","source":"https://www.toureiffel.paris/fr/plan-acces","explanation":"La tour Eiffel se dresse sur le Champ-de-Mars, dans le 7ᵉ arrondissement de Paris.","checkedAt":"2026-12-14"},
20:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Les quatre villes sont canadiennes, mais Ottawa est celle qui a le statut de capitale nationale.","checkedAt":"2026-12-14"},
23:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Athènes est la capitale grecque. Les autres choix sont les capitales de l’Italie, de la Bulgarie et du Portugal.","checkedAt":"2026-12-14"},
27:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"Au correspond à l’or, numéro 79. Ag désigne un autre métal précieux, l’argent.","checkedAt":"2026-12-14"},
55:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Sydney et Melbourne sont bien australiennes. La capitale du pays est Canberra.","checkedAt":"2026-12-14"},
57:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Thimphou est la capitale du Bhoutan. Katmandou est celle du Népal.","checkedAt":"2026-12-14"},
59:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Reykjavik est la capitale islandaise. Oslo et Helsinki sont celles de la Norvège et de la Finlande.","checkedAt":"2026-12-14"},
62:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"À la case 74 du tableau périodique se trouve le tungstène, dont le symbole est W.","checkedAt":"2026-12-14"},
131:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Tokyo est la capitale du Japon. Kyoto, Osaka et Nagoya sont trois autres villes japonaises.","checkedAt":"2026-12-14"},
135:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Bichkek est la capitale du Kirghizistan, aussi appelé Kirghizstan. Tachkent se trouve en Ouzbékistan.","checkedAt":"2026-12-14"},
141:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"Le fer occupe la case 26 du tableau périodique et porte le symbole Fe.","checkedAt":"2026-12-14"},
149:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Dakar est la capitale du Sénégal. Bamako est celle du Mali.","checkedAt":"2026-12-14"},
152:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Paramaribo est la capitale du Suriname. Georgetown est celle du Guyana.","checkedAt":"2026-12-14"},
156:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"Sb est le symbole de l’antimoine, élément 51. Le silicium a pour symbole Si.","checkedAt":"2026-12-14"},
204:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Santiago est la capitale chilienne. Lima est la capitale du Pérou.","checkedAt":"2026-12-14"},
207:{"status":"verified","source":"https://cnig.gouv.fr/IMG/pdf/liste_pays_territoires_et_villes_du_monde_fev_2025.pdf","explanation":"Maseru, également écrit Maséru, est la capitale du Lesotho. Gaborone est celle du Botswana.","checkedAt":"2026-12-14"},
212:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"Le numéro atomique 82 correspond au plomb, que le tableau périodique désigne par Pb.","checkedAt":"2026-12-14"},
317:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"Le potassium porte le symbole K et le numéro 19. La lettre P désigne le phosphore.","checkedAt":"2026-12-14"},
386:{"status":"verified","source":"https://www.nasa.gov/history/dawn-of-the-space-age/","explanation":"Le 4 octobre 1957, l’Union soviétique a lancé Spoutnik 1, premier satellite artificiel de la Terre.","checkedAt":"2026-12-14"},
406:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"Ag désigne l’argent, élément 47. L’argon a pour symbole Ar.","checkedAt":"2026-12-14"},
435:{"status":"verified","source":"https://www.ciaaw.org/atomic-weights.htm","explanation":"Sn désigne l’étain, numéro 50. Il précède immédiatement l’antimoine dans le tableau périodique.","checkedAt":"2026-12-14"},
461:{"status":"verified","source":"https://www.nasa.gov/history/60-years-ago-the-first-animal-in-orbit/","explanation":"La chienne Laïka est devenue le premier animal en orbite autour de la Terre le 3 novembre 1957, à bord de Spoutnik 2.","checkedAt":"2026-12-14"},
477:{"status":"verified","source":"https://www.festival-cannes.com/f/le-cinquieme-element/","explanation":"Luc Besson a réalisé Le Cinquième Élément, présenté hors compétition à Cannes en 1997.","checkedAt":"2026-12-14"},
7:{"status":"verified","source":"https://science.nasa.gov/mars/facts/","explanation":"Mars doit sa couleur rouge à l’oxydation du fer présent dans ses roches et poussières.","checkedAt":"2026-12-14"},
28:{"status":"verified","source":"https://science.nasa.gov/mercury/facts/","explanation":"Mercure orbite à environ 58 millions de kilomètres du Soleil en moyenne.","checkedAt":"2026-12-14"},
138:{"status":"verified","source":"https://science.nasa.gov/jupiter/jupiter-facts/","explanation":"La Grande Tache rouge est une immense tempête dans l’atmosphère de Jupiter.","checkedAt":"2026-12-14"},503:{status:"verified",source:"https://science.nasa.gov/mars/facts/",explanation:"Le dioxyde de carbone domine la fine atmosphère martienne, qui contient aussi de l’azote et de l’argon.",checkedAt:"2026-12-14"}});
export function validReview(record){
 if(!record||record.status!=="verified")return false;
 if(typeof record.explanation!=="string"||!record.explanation.trim())return false;
 if(typeof record.source!=="string"||!/^https?:\/\/[^\s]+$/i.test(record.source))return false;
 if(typeof record.checkedAt!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(record.checkedAt))return false;
 const date=new Date(record.checkedAt);
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===record.checkedAt&&date.getTime()<=Date.now();
}
export function reviewFor(id){
 if(!Number.isInteger(id)||!bank[id])return null;
 const record=reviews[id];
 if(record?.status==="rejected"||validReview(record))return record;
 return {status:"pending"};
}
export function reviewSummary(){
 const counts={verified:0,pending:0,rejected:0};
 for(const id of activeIds){const status=reviewFor(id).status;counts[status]++;}
 return counts;
}
