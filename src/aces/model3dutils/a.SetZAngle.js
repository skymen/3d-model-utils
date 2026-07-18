export const config = {
  "listName": "Set Z angle",
  "displayText": "{my} Set Z angle to [i]{0}[/i]",
  "description": "Set the model rotation around Z (degrees). Consider using the instance's 2D angle for Z-facing instead.",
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
  this._az = a;
  this._markDirty();
};
