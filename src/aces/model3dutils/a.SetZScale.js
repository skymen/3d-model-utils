export const config = {
  "listName": "Set Z scale",
  "displayText": "{my} Set Z scale to [i]{0}[/i]",
  "description": "Set the Z scale multiplier (negative mirrors).",
  "params": [
    {
      "id": "z-scale",
      "name": "Z scale",
      "desc": "Z scale multiplier.",
      "type": "number",
      "initialValue": "1"
    }
  ]
};

export const expose = true;

export default function (v) {
  this._sz = v;
  this._markDirty();
};
