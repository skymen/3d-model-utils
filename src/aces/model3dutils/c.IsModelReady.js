export const config = {
  "listName": "Is model ready",
  "displayText": "{my} Is model ready",
  "description": "True once the attached 3D model has loaded and its bounds were measured.",
  "isInvertible": true,
  "params": []
};

export const expose = true;

export default function () {
  return this._boundsReady;
};
