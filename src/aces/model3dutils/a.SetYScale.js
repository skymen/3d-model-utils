export const config = {
  "listName": "Set Y scale",
  "displayText": "{my} Set Y scale to [i]{0}[/i]",
  "description": "Set the Y scale multiplier (negative mirrors).",
  "params": [
    {
      "id": "y-scale",
      "name": "Y scale",
      "desc": "Y scale multiplier.",
      "type": "number",
      "initialValue": "1"
    }
  ]
};

export const expose = true;

export default function (v) {
  this._sy = v;
  this._markDirty();
};
