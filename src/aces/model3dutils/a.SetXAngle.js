export const config = {
  "listName": "Set X angle",
  "displayText": "{my} Set X angle to [i]{0}[/i]",
  "description": "Set the model rotation around X (degrees).",
  "params": [
    {
      "id": "angle",
      "name": "Angle",
      "desc": "Angle in degrees.",
      "type": "number",
      "initialValue": "0"
    }
  ]
};

export const expose = true;

export default function (a) {
  this._ax = a;
  this._markDirty();
};
