export const config = {
  "highlight": true,
  "listName": "Set rotation",
  "displayText": "{my} Set rotation to [b]{0}, {1}, {2}[/b]",
  "description": "Set the model rotation (euler degrees, zyx order). The instance's 2D angle composes on top.",
  "params": [
    {
      "id": "x",
      "name": "X",
      "desc": "X angle in degrees.",
      "type": "number",
      "initialValue": "0"
    },
    {
      "id": "y",
      "name": "Y",
      "desc": "Y angle in degrees.",
      "type": "number",
      "initialValue": "0"
    },
    {
      "id": "z",
      "name": "Z",
      "desc": "Z angle in degrees.",
      "type": "number",
      "initialValue": "0"
    }
  ]
};

export const expose = true;

export default function (x, y, z) {
  this._ax = x;
  this._ay = y;
  this._az = z;
  this._markDirty();
};
