// Server only. No pair list or deck position belongs in the mobile payload.
import {randomInt} from 'node:crypto';

const pairs=[
  ['Décapsuleur','Tire-bouchon'], ['Vestiaire','Porte-manteau'],
  ['Cacahuètes','Noix de cajou'], ['Saucisson','Chorizo'],
  ['Expresso','Café allongé'], ['Sirop de grenadine','Sirop de fraise'],
  ['Paille','Touillette'], ['Rondelle de citron','Feuille de menthe'],
  ['Carte des boissons','Ardoise du jour'], ['Réservation','Liste d’attente'],
  ['Banquette','Canapé'], ['Guirlande','Néon'],

  ['Karaoké','Blind test'], ['Micro','Mégaphone'], ['Concert','Festival'],
  ['Guitare','Ukulélé'], ['Batterie','Tambourin'], ['DJ','Animateur'],
  ['Refrain','Couplet'], ['Disque vinyle','Cassette audio'],
  ['Bal','Boîte de nuit'], ['Rappel','Première partie'],

  ['Terrasse','Balcon'], ['Tabouret','Chaise haute'], ['Comptoir','Guichet'],
  ['Plateau','Planche à découper'], ['Sous-bock','Dessous de plat'],
  ['Chope','Verre à pied'], ['Carafe','Gourde'], ['Glaçon','Glace pilée'],
  ['Addition','Ticket de caisse'], ['Pourboire','Monnaie'],

  ['Frites','Chips'], ['Pizza','Flammekueche'], ['Croque-monsieur','Panini'],
  ['Raclette','Fondue'], ['Bretzel','Gressin'], ['Crêpe','Gaufre'],
  ['Pop-corn','Barbe à papa'], ['Sauce piquante','Moutarde'],
  ['Olive','Cornichon'], ['Citronnade','Limonade'],

  ['Baby-foot','Billard'], ['Bowling','Pétanque'], ['Dominos','Dés'],
  ['Échecs','Dames'], ['Bingo','Tombola'], ['Manette','Télécommande'],
  ['Salle d’arcade','Fête foraine'], ['Casse-tête en bois','Puzzle'],
  ['Patins à roulettes','Patins à glace'], ['Trampoline','Château gonflable'],

  ['Minitel','Ordinateur'], ['Téléphone à clapet','Téléphone à cadran'],
  ['Baladeur','Autoradio'], ['Magnétoscope','Lecteur DVD'],
  ['Carte postale','Lettre d’amour'], ['Réveil','Minuteur'],
  ['Cabine photo','Selfie'], ['Camping','Colonie de vacances'],
  ['Bouée','Matelas gonflable'], ['Parasol','Parapluie'],

  ['Bande-annonce','Générique'], ['Doublage','Sous-titrage'],
  ['Série policière','Film d’espionnage'], ['Manga','Comics'],
  ['Fan-club','Groupe de supporters'], ['Tapis rouge','Podium'],

  ['Billes','Osselets'], ['Marelle','Corde à sauter'],
  ['Cartable','Sac à dos'], ['Tableau noir','Ardoise magique'],
  ['Appareil jetable','Appareil instantané'], ['Disquette','Clé USB'],

  ['Happy hour','Tournée générale'], ['Tireuse','Shaker'],
  ['Table de poker','Table de blackjack'], ['Boule à facettes','Stroboscope'],
  ['Piste de danse','Scène'], ['Dernière commande','Dernier métro'],

  ['Mousse de bière','Chantilly'], ['Tonneau','Bouteille'],
  ['Guacamole','Houmous'], ['Brochette','Hot-dog'],
  ['Serviette en papier','Bavoir'],

  ['Fléchettes','Palets bretons'], ['Flipper','Machine à sous'],
  ['Joker','As de pique'], ['Pile ou face','Pierre-feuille-ciseaux'],
  ['Cache-cache','Colin-maillard'],

  ['Juke-box','Boîte à musique'], ['Compil de l’été','Bande originale'],
  ['Cabine téléphonique','Boîte aux lettres'], ['Télétexte','Programme télé'],
  ['Scoubidou','Bracelet brésilien'],

  ['Moules','Huîtres'], ['Phare','Sémaphore'],
  ['Voilier','Vedette à moteur'], ['Château de sable','Bonhomme de neige'],
  ['Crème solaire','Après-soleil'],

  ['Frisbee','Boomerang'], ['Auto-tamponneuse','Kart'],
  ['Grande roue','Manège à chevaux'], ['Barque','Pédalo'],
  ['Toboggan','Balançoire'],

  ['Pain de mie','Brioche'], ['Macaron','Meringue'],
  ['Chausson aux pommes','Pain aux raisins'], ['Sorbet','Granité'],
  ['Pomme d’amour','Banane flambée'],

  ['Piano','Synthétiseur'], ['Trompette','Trombone'],
  ['Violon','Violoncelle'], ['Casque audio','Écouteurs'],
  ['Chorale','Fanfare'],

  ['Toupie','Yo-yo'], ['Pâte à modeler','Pâte à sel'],
  ['Stylo plume','Stylo à bille'], ['Diapositive','Négatif photo'],
  ['Carnet de correspondance','Cahier de textes'],

  ['Mojito','Margarita'], ['Cidre','Vin chaud'],
  ['Bière blonde','Bière brune'], ['Lait frappé','Chocolat chaud'],
  ['Théière','Cafetière'],

  ['Ketchup','Mayonnaise'], ['Nachos','Tacos'],
  ['Camembert','Roquefort'], ['Caramel au beurre salé','Pâte à tartiner'],
  ['Crème brûlée','Flan au caramel'],

  ['Carton jaune','Carton rouge'], ['Penalty','Coup franc'],
  ['Maillot de foot','Écharpe de supporter'], ['Tribunes','Loge VIP'],
  ['Coup d’envoi','Coup de sifflet final'],

  ['Perruque','Fausse moustache'], ['Confettis','Serpentins'],
  ['Soirée pyjama','Bal masqué'], ['Canon à mousse','Machine à fumée'],
  ['Feu d’artifice','Spectacle de drones'],

  ['Bouchon de liège','Capsule en métal'], ['Pinte de bière','Demi de bière'],
  ['Planche de charcuterie','Assiette de fromages'], ['Cendrier','Vide-poche'],
  ['Oignon frit','Beignet de calamar'],

  ['Clip musical','Pub télé'], ['Playback','Chant en direct'],
  ['Bêtisier','Caméra cachée'], ['Jeu télévisé','Téléréalité'],
  ['Figurant','Cascadeur'],

  ['Autographe','Dédicace vidéo'], ['Concert acoustique','Concert électrique'],
  ['Cours de salsa','Cours de rock'], ['Disque d’or','Disque de platine'],
  ['Billet de concert','Pass en coulisses']
];

// One cycle per service instance, shared across tables. Commit only after
// the game has been saved. A failed start must not consume a pair.
export function wordDeck(){
  let remaining=[],last,pending=false;
  function peek(){
    if(!remaining.length){
      do {
        remaining=pairs.slice();
        for(let i=remaining.length-1;i>0;i--){
          const j=randomInt(i+1);
          [remaining[i],remaining[j]]=[remaining[j],remaining[i]];
        }
      } while(remaining.at(-1)===last);
    }
    pending=true;
    return remaining.at(-1).slice();
  }
  function consume(){
    if(!pending)throw Error('Aucun tirage en attente');
    pending=false;
    last=remaining.pop();
  }
  return {peek,consume};
}
