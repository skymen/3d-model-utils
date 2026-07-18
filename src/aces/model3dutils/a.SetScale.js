export const config = {
  "highlight": true,
  "listName": "Set scale",
  "displayText": "{my} Set scale to [i]{0}[/i]",
  "description": "Set the uniform scale (model units).",
  "params": [
    {
      "id": "scale",
      "name": "Scale",
      "desc": "Uniform scale (1 = model's authored size).",
      "type": "number",
      "initialValue": "1"
    }
  ]
};

export const expose = true;

export default function (scale) {
  this._scale = scale;
  this._markDirty();
};
