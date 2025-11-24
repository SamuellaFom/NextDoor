import { CategoryEvent } from "../services/db/models/pg/models/categoryEvent";
import { CategoryService } from "../services/db/models/pg/models/categoryService";

export const categoryEventFixtures: Partial<CategoryEvent>[] = [
  { nom: "Spectacle (théâtre, danse, cirque)" },
  { nom: "Concert / Musique live" },
  { nom: "Exposition / Galerie d’art" },
  { nom: "Projection cinéma / Film" },
  { nom: "Conférence / Rencontre d’auteur" },

  { nom: "Jeux de société" },
  { nom: "Jeux vidéo / LAN" },
  { nom: "Soirée quiz / blind test" },
  { nom: "Escape game" },
  { nom: "Karaoké" },

  { nom: "Sport collectif (foot, basket, volley…)" },
  { nom: "Sport individuel (yoga, course, fitness…)" },
  { nom: "Randonnée / Marche" },
  { nom: "Tournoi amateur" },
  { nom: "Initiation sportive" },

  { nom: "Balade / Découverte nature" },
  { nom: "Jardinage collectif" },
  { nom: "Pique-nique / Barbecue" },
  { nom: "Camping / Bivouac" },

  { nom: "Vide-grenier / Brocante" },
  { nom: "Marché (local, artisanal…)" },
  { nom: "Réunion de quartier / Débat" },
  { nom: "Fête de rue / Kermesse" },

  { nom: "Atelier bricolage / réparation" },
  { nom: "Atelier artistique (peinture, sculpture…)" },
  { nom: "Atelier cuisine / pâtisserie" },
  { nom: "Atelier couture / tricot" },
  { nom: "Atelier numérique / tech" },

  { nom: "Collecte solidaire (nourriture, vêtements…)" },
  { nom: "Action éco-citoyenne (nettoyage, recyclage…)" },
  { nom: "Bénévolat / Chantier participatif" },
  { nom: "Forum associatif" },
  { nom: "Don du sang" },

  { nom: "Formation / Masterclass" },
  { nom: "Cours du soir / Langue" },
  { nom: "Cercle de lecture / Discussion" },
  { nom: "Méditation / Bien-être" }
];

export const categoryServicesFixtures: Partial<CategoryService>[] = [
  { nom: "Ménage / Entretien de la maison" },
  { nom: "Préparation de repas / Aide culinaire" },
  { nom: "Courses / Achats de proximité" },

  { nom: "Garde d’enfants à domicile" },
  { nom: "Accompagnement école / activités" },

  { nom: "Garde d’animaux à domicile" },
  { nom: "Promenade de chien" },

  { nom: "Petits travaux / Réparation" },
  { nom: "Montage de meubles" },
  { nom: "Déménagement / Aide au transport" },

  { nom: "Jardinage / Entretien extérieur" },
  { nom: "Tonte de pelouse / Taille de haies" },

  { nom: "Aide informatique / Dépannage PC" },
  { nom: "Assistance smartphone / tablette" },

  { nom: "Covoiturage local" },
  { nom: "Transport / Accompagnement personnes" },

  { nom: "Cours particuliers (soutien scolaire)" },
  { nom: "Initiation informatique / numérique" },

  { nom: "Couture / Retouches vêtements" },
  { nom: "Repassage à domicile" },

  { nom: "Surveillance logement / animaux" },
  { nom: "Présence rassurante pour personne seule" }
];
