// Stable question IDs. Missing records are pending, never verified.
import {bank} from "./questions-v2.js";
import {activeIds} from "./question-catalog.js";
export const reviews=Object.freeze({
641:{"status":"verified","source":"https://www.olympics.com/cio/faq/le-symbole-olympique-et-autres-elements-identitaires/quelle-est-la-signification-des-anneaux-olympiques","explanation":"Les cinq anneaux de taille égale symbolisent l’union des cinq continents.","checkedAt":"2026-12-14"},
642:{"status":"verified","source":"https://www.olympics.com/cio/news/de-la-gloire-olympique-a-l-impact-local-sevran-accueillera-la-piscine-des-jeux-de-paris-2024","explanation":"À Paris, Léon Marchand a ajouté une médaille de bronze à ses quatre titres olympiques.","checkedAt":"2026-12-14"},
643:{"status":"verified","source":"https://www.rolandgarros.com/fr-fr/photo-gallery/roland-garros-hommme-qui-flirtait-avec-les-nuages-vie-de-l-aviateur?photo=5","explanation":"L’aviateur a effectué la traversée de la Méditerranée en un seul vol le 23 septembre 1913.","checkedAt":"2026-12-14"},
644:{"status":"verified","source":"https://resources.world.rugby/worldrugby/document/2021/02/22/9b1f768b-7ee1-4169-ad61-42224d236737/World-Rugby-Laws-2021-EN-v4.pdf#page=33","explanation":"La règle 2 de World Rugby décrit un ballon ovale constitué de quatre panneaux.","checkedAt":"2026-12-14"},
645:{"status":"verified","source":"https://www.cheminsdememoire.gouv.fr/fr/revue/1944-operation-overlord","explanation":"Les plages normandes, dont Utah Beach, ont accueilli le débarquement de l’opération Overlord.","checkedAt":"2026-12-14"},
646:{"status":"verified","source":"https://www.elysee.fr/emmanuel-macron/2019/07/14/message-du-president-de-la-republique-14-juillet-2019","explanation":"La prise de la Bastille est associée au 14 juillet. Cette date est devenue la fête nationale française en 1880.","checkedAt":"2026-12-14"},
647:{"status":"verified","source":"https://www.inao.gouv.fr/sites/default/files/2024-10/CP_INAO_La%20Cancoillotte%20reconnue%20en%20IGP_20-05-2022_.pdf#page=1","explanation":"En Franche-Comté, on déguste notamment la cancoillotte froide sur du pain. On la fabrique à partir de metton.","checkedAt":"2026-12-14"},
648:{"status":"verified","source":"https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A262125-1/general-information","explanation":"Le nom scientifique Ginkgo biloba évoque les lobes de ces feuilles en forme d’éventail.","checkedAt":"2026-12-14"},
649:{"status":"verified","source":"https://www.larousse.fr/encyclopedie/divers/trait%C3%A9s_de_Westphalie/149773","explanation":"Les négociations ont eu lieu à Münster et à Osnabrück, en Westphalie. Plusieurs traités ont conclu la paix en 1648.","checkedAt":"2026-12-14"},
591:{"status":"verified","source":"https://whc.unesco.org/en/list/1100","explanation":"Le Corcovado et la baie de Guanabara font partie du paysage de Rio classé par l’UNESCO.","checkedAt":"2026-12-14"},
592:{"status":"verified","source":"https://whc.unesco.org/en/list/166","explanation":"Les voûtes de l’opéra de Sydney se découpent sur le port, au bout d’une presqu’île.","checkedAt":"2026-12-14"},
593:{"status":"verified","source":"https://whc.unesco.org/document/208914#page=16","explanation":"Stonehenge se trouve dans le sud du Wiltshire, en Angleterre.","checkedAt":"2026-12-14"},
594:{"status":"verified","source":"https://whc.unesco.org/en/list/252/","explanation":"Ce mausolée de marbre blanc a été construit à Agra sur ordre de Shah Jahan.","checkedAt":"2026-12-14"},
595:{"status":"verified","source":"https://whc.unesco.org/document/118173#page=1","explanation":"L’île de la statue de la Liberté a pris son nom actuel en 1956.","checkedAt":"2026-12-14"},
596:{"status":"verified","source":"https://science.nasa.gov/venus/venus-facts/","explanation":"Un puissant effet de serre retient la chaleur sur Vénus, où même le plomb fondrait.","checkedAt":"2026-12-14"},
597:{"status":"verified","source":"https://science.nasa.gov/saturn/facts/","explanation":"Des milliards de fragments forment les anneaux. Ils ne constituent pas une piste solide.","checkedAt":"2026-12-14"},
598:{"status":"verified","source":"https://science.nasa.gov/Uranus/facts/","explanation":"L’axe de rotation très incliné d’Uranus lui donne cette drôle d’allure.","checkedAt":"2026-12-14"},
599:{"status":"verified","source":"https://science.nasa.gov/svs/supersonic-wind/","explanation":"Neptune détient le record des vents planétaires du Système solaire.","checkedAt":"2026-12-14"},
600:{"status":"verified","source":"https://science.nasa.gov/blogs/solar-cycle-25/2022/06/10/solar-flares-faqs/","explanation":"La lumière solaire voyage environ huit minutes avant de nous parvenir.","checkedAt":"2026-12-14"},
601:{"status":"verified","source":"https://www.fifa.com/en/watch/5K4GITGnR7rXaJHF0s0G1T","explanation":"La FIFA répertorie ce but d’Iniesta à la 115e minute, en prolongation.","checkedAt":"2026-12-14"},
602:{"status":"verified","source":"https://www.fifa.com/en/tournaments/mens/worldcup/articles/argentina-england-1986-diego-maradona","explanation":"Maradona a marqué ce but lors du quart de finale Argentine-Angleterre au Mexique.","checkedAt":"2026-12-14"},
603:{"status":"verified","source":"https://worldathletics.org/records/all-time-toplists/sprints/100-metres/all/men/senior","explanation":"Le Jamaïcain a signé ce chrono à Berlin le 16 août 2009.","checkedAt":"2026-12-14"},
604:{"status":"verified","source":"https://www.letour.fr/fr/la-course/enjeux-sportifs","explanation":"C’est le cumul de points qui détermine le porteur du maillot vert.","checkedAt":"2026-12-14"},
605:{"status":"verified","source":"https://www.world.rugby/news/605998/new-zealand-all-black-liam-messam-haka?lang=en","explanation":"Les rugbymen néo-zélandais se rassemblent pour le haka avant le coup d’envoi.","checkedAt":"2026-12-14"},
606:{"status":"verified","source":"https://collections.louvre.fr/ark%3A/53355/cl010062370","explanation":"Le Louvre identifie le modèle de La Joconde comme Lisa Gherardini, épouse de Francesco del Giocondo.","checkedAt":"2026-12-14"},
607:{"status":"verified","source":"https://www.musee-orsay.fr/fr/oeuvres/petite-danseuse-de-quatorze-ans-961","explanation":"Le musée d’Orsay présente cette jeune danseuse parmi les œuvres d’Edgar Degas.","checkedAt":"2026-12-14"},
608:{"status":"verified","source":"https://www.tintin.com/fr/news/5111/statuette-tournesol-au-pendule","explanation":"Le professeur Tryphon Tournesol se fie volontiers aux oscillations de son pendule.","checkedAt":"2026-12-14"},
609:{"status":"verified","source":"https://www.tintin.com/fr/news/3793/herge-a-t-il-habite-a-moulinsart","explanation":"Une brochure de Cheverny a même été retrouvée dans la documentation d’Hergé.","checkedAt":"2026-12-14"},
610:{"status":"verified","source":"https://www.harrypotter.com/fr/fact-file/characters-and-pets/hedwig","explanation":"Harry reçoit pour ses onze ans un harfang des neiges qui devient son compagnon.","checkedAt":"2026-12-14"},
611:{"status":"verified","source":"https://handbook.fide.com/chapter/E01pre2014","explanation":"Le fou se déplace uniquement en diagonale. Il reste donc sur sa couleur de départ.","checkedAt":"2026-12-14"},
612:{"status":"verified","source":"https://tetris.com/about","explanation":"Même la longue barre et le bloc carré contiennent chacun quatre carrés.","checkedAt":"2026-12-14"},
613:{"status":"verified","source":"https://pacman.com/en/character/","explanation":"Blinky mène le quatuor de fantômes qui poursuit Pac-Man.","checkedAt":"2026-12-14"},
614:{"status":"verified","source":"https://rubiks.com/products/rubiks-4x4","explanation":"Le fabricant indique 43 quintillions en anglais, soit environ 43 milliards de milliards en français.","checkedAt":"2026-12-14"},
615:{"status":"verified","source":"https://instructions.hasbro.com/fr-ch/instruction/puissance-4","explanation":"Quatre pions de même couleur alignés en diagonale donnent aussi la victoire.","checkedAt":"2026-12-14"},
616:{"status":"verified","source":"https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html","explanation":"Armstrong commandait la mission et Aldrin pilotait le module lunaire. Collins avait la responsabilité de Columbia.","checkedAt":"2026-12-14"},
617:{"status":"verified","source":"https://www.nasa.gov/history/120-years-ago-the-first-powered-flight-at-kitty-hawk/","explanation":"Orville Wright a effectué le premier vol motorisé du Flyer le 17 décembre 1903. Trois autres vols ont suivi ce jour-là.","checkedAt":"2026-12-14"},
618:{"status":"verified","source":"https://www.rmg.co.uk/stories/maritime-history/rms-titanic-facts","explanation":"Le paquebot faisait route vers New York lorsqu’il a heurté un iceberg dans l’Atlantique Nord.","checkedAt":"2026-12-14"},
619:{"status":"verified","source":"https://home.cern/science/computing/the-birth-of-the-web/","explanation":"Le Britannique Tim Berners-Lee a conçu le Web alors qu’il travaillait au CERN.","checkedAt":"2026-12-14"},
620:{"status":"verified","source":"https://www.mountvernon.org/george-washington/the-first-president","explanation":"George Washington a inauguré la fonction de président des États-Unis en 1789.","checkedAt":"2026-12-14"},
621:{"status":"verified","source":"https://www.pixar.com/ratatouille","explanation":"Rémy a un talent pour la cuisine et un sérieux problème pour y entrer, puisqu’il est un rat.","checkedAt":"2026-12-14"},
622:{"status":"verified","source":"https://www.pixar.com/cars-3","explanation":"Même quand les courses l’emmènent au loin, Flash reste attaché à Radiator Springs.","checkedAt":"2026-12-14"},
623:{"status":"verified","source":"https://www.pixar.com/monsters-inc","explanation":"L’usine de Monstropolis traite les cris que les monstres provoquent chez les enfants.","checkedAt":"2026-12-14"},
624:{"status":"verified","source":"https://www.pixar.com/finding-nemo","explanation":"Marin est le père de Nemo. Il part à sa recherche lorsque le petit poisson disparaît.","checkedAt":"2026-12-14"},
625:{"status":"verified","source":"https://www.pixar.com/upfilm","explanation":"Carl attache des milliers de ballons à sa maison et s’envole vers l’Amérique du Sud.","checkedAt":"2026-12-14"},
626:{"status":"verified","source":"https://www.metallica.com/history","explanation":"Cet album porte en réalité le nom du groupe. Les fans l’ont surnommé le Black Album.","checkedAt":"2026-12-14"},
627:{"status":"verified","source":"https://eurovision.tv/sites/default/files/uploads/2023-04/EUROVISION%202023%20MEDIA%20HANDBOOK_0.pdf#page=63","explanation":"Le guide officiel de l’Eurovision répertorie Hard Rock Hallelujah sous les couleurs de la Finlande, avec Lordi en 2006.","checkedAt":"2026-12-14"},
628:{"status":"verified","source":"https://eurovision.tv/sites/default/files/uploads/2023-05/EUROVISION%202023%20MEDIA%20HANDBOOK%20%281%29.pdf#page=39","explanation":"À Dublin, Céline Dion a interprété Ne partez pas sans moi pour la Suisse.","checkedAt":"2026-12-14"},
629:{"status":"verified","source":"https://store-au.queenonline.com/collections/news-of-the-world","explanation":"Freddie Mercury a écrit ce titre pour Queen. Il figure sur News of the World, paru en 1977.","checkedAt":"2026-12-14"},
630:{"status":"verified","source":"https://eu-shop.daftpunk.com/fr/products/2lp-random-access-memories","explanation":"Get Lucky figure sur Random Access Memories, un album auquel participent notamment Pharrell Williams et Nile Rodgers.","checkedAt":"2026-12-14"},
631:{"status":"verified","source":"https://iba-world.com/iba-cocktail/mojito/","explanation":"La recette de l’IBA mêle des brins de menthe au sucre et au jus de citron vert.","checkedAt":"2026-12-14"},
632:{"status":"verified","source":"https://iba-world.com/iba-cocktail/margarita/","explanation":"L’IBA indique une tequila 100 % agave pour cette recette à trois ingrédients.","checkedAt":"2026-12-14"},
633:{"status":"verified","source":"https://iba-world.com/iba-cocktail/lemon-drop-martini/","explanation":"Le jus de citron jaune frais accompagne la vodka et le triple sec.","checkedAt":"2026-12-14"},
634:{"status":"verified","source":"https://iba-world.com/iba-cocktail/irish-coffee/","explanation":"La recette associe du café noir chaud, du whiskey irlandais et de la crème fraîche refroidie.","checkedAt":"2026-12-14"},
635:{"status":"verified","source":"https://iba-world.com/iba-cocktail/spritz/","explanation":"La recette prévoit 90 ml de prosecco pour 60 ml d’Aperol, plus un trait d’eau gazeuse.","checkedAt":"2026-12-14"},
636:{"status":"verified","source":"https://nationalzoo.si.edu/animals/giant-panda-faqs","explanation":"À l’état sauvage, le panda géant mange presque exclusivement du bambou.","checkedAt":"2026-12-14"},
637:{"status":"verified","source":"https://nationalzoo.si.edu/animals/news/why-are-flamingos-pink-and-other-flamingo-facts","explanation":"Le corps du flamant transforme des pigments provenant notamment des algues et de petits crustacés.","checkedAt":"2026-12-14"},
638:{"status":"verified","source":"https://animals.sandiegozoo.org/plants/eucalypt","explanation":"Le koala se nourrit de feuilles d’eucalyptus.","checkedAt":"2026-12-14"},
639:{"status":"verified","source":"https://pubs.usgs.gov/of/2019/1022/ofr20191022.pdf#page=125","explanation":"La loutre peut se servir d’une pierre comme marteau ou comme enclume pour casser la coquille.","checkedAt":"2026-12-14"},
640:{"status":"verified","source":"https://animals.sandiegozoo.org/animals/two-toed-sloth?vm=r","explanation":"Le paresseux à deux doigts passe presque toute sa vie à l’envers dans les arbres, même pour manger.","checkedAt":"2026-12-14"},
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
