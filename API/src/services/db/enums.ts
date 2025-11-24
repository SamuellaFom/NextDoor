export enum ModerationStatus {
  EN_ATTENTE = "en_attente",
  TRAITE = "traite",
  REJETE = "rejete",
}

export enum StatusUser {
  ONLINE = "online",
  OFFLINE = "offline",
}

export enum StatusService {
  OUVERT = 'ouvert',
  TERMINE = 'termine',
  ANNULE = 'annule',
  CONTREOFFRE = 'contre_offre'
}

export enum StatusTroc {
  OUVERT = 'ouvert',
  TERMINE = 'termine',
  ANNULE = 'annule',
  EXPIRE = 'expire',
}

export enum StatusEvent {
  OUVERT = 'ouvert',
  INSCRIPTION_OUVERTE = 'inscription_ouverte',
  INSCRIPTION_FERMEE = 'inscription_fermee',
  COMPLET = 'complet',
  EN_ATTENTE = 'en_attente_evenement',
  EN_COURS = 'en_cours',
  TERMINE = 'termine',
  ANNULE = 'annule',
}

export enum StatusModeration {
  TRAITE = "traite",
  EN_COURS = "en_cours",
  OUVERT = "ouvert",
  REJETE = "rejete",
}

export enum TypeSanction {
  AVERTISSEMENT = "avertissement",
  BANNISSEMENT_TEMPORAIRE = "bannissement_temporaire",
  BANNISSEMENT_DEFINITIF = "bannissement_definitif",
}

export enum TypeRole {
  ADMIN = "admin",
  UTILISATEUR = "utilisateur",
}

export enum InteractionType {
  MESSAGE_PRIVATE = "MESSAGE_PRIVATE",
  PARTICIPATE_EVENT = "PARTICIPATE_EVENT",
  CHAT_EVENT = "CHAT_EVENT",
  SERVICE_TRANSACTION = "SERVICE_TRANSACTION",
  TROC_TRANSACTION = "TROC_TRANSACTION",
}

export enum StatusTransaction {
  PROPOSE = 'propose',
  ACCEPTE = 'accepte',
  REFUSE = 'refuse',
}

export enum CompensationType {
  MONETAIRE = "MONETAIRE",
  SERVICE = "SERVICE",
  NON_RÉMUNÉRÉ = "NON_RÉMUNÉRÉ"
}

export enum MessageType {
  TEXT = 'TEXT',
  SERVICE_PROPOSITION = 'SERVICE_PROPOSITION',
  TROC_PROPOSITION = 'TROC_PROPOSITION',
}

export enum StatusArticle {
  PUBLISHED = "published",
  HIDDEN    = "hidden",
}

export enum StatusComment {
  PUBLISHED = "published",
  HIDDEN    = "hidden",
}