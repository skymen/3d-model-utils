export const config = {
  "listName": "Set auto size",
  "displayText": "{my} Set auto size [i]{0}[/i]",
  "description": "Enable or disable driving the instance size from model units x scale.",
  "params": [
    {
      "id": "enable",
      "name": "Enable",
      "desc": "Enable auto size.",
      "type": "boolean",
      "initialValue": "true"
    }
  ]
};

export const expose = true;

export default function (enable) {
  this._autoSize = enable;
  this._markDirty();
};
