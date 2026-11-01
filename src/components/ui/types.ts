import type { ProjectShape } from "../../content.config";

/**
 * Carte associée à l'un des quatre symboles (services, compétences…).
 * Sans `shape`, le symbole suit le cycle △ ○ × □ selon la position.
 */
export interface ShapeCardItem {
  shape?: ProjectShape;
  titre: string;
  texte: string;
  tags?: string[];
}
