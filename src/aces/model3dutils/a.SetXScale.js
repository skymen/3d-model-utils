export const config = {
  "listName": "Set X scale",
  "displayText": "{my} Set X scale to [i]{0}[/i]",
  "description": "Set the X scale multiplier (negative mirrors).",
  "params": [
    {
      "id": "x-scale",
      "name": "X scale",
      "desc": "X scale multiplier.",
      "type": "number",
      "initialValue": "1"
    }
  ]
};

export const expose = true;

export default function (v) {
  this._sx = v;
  this._markDirty();
};
