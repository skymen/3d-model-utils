export const config = {
  "listName": "On model ready",
  "displayText": "{my} On model ready",
  "description": "Triggered once the attached 3D model has loaded and its model-unit bounds were measured.",
  "isTrigger": true,
  "isInvertible": false,
  "isCompatibleWithTriggers": false,
  "params": []
};

export const expose = true;

export default function () {
  return true;
};
