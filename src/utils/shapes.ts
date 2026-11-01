import { PROJECT_SHAPES, type ProjectShape } from "../content.config";

/** Symbole d'un élément selon sa position dans une liste : cycle △ ○ × □. */
export function shapeAt(index: number): ProjectShape {
  return PROJECT_SHAPES[index % PROJECT_SHAPES.length];
}
