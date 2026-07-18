export const config = {
  "listName": "Set Y angle",
  "displayText": "{my} Set Y angle to [i]{0}[/i]",
  "description": "Set the model rotation around Y (degrees).",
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
  this._ay = a;
  this._markDirty();
};
