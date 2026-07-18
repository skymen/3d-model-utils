export const config = {
  "listName": "Set anchor",
  "displayText": "{my} Set anchor to [i]{0}[/i]",
  "description": "Set what the instance position anchors: the glb file origin or the model AABB center.",
  "params": [
    {
      "id": "anchor",
      "name": "Anchor",
      "desc": "Anchor mode.",
      "type": "combo",
      "initialValue": "glb-origin",
      "items": [
        {
          "glb-origin": "glb origin"
        },
        {
          "aabb-center": "AABB center"
        }
      ]
    }
  ]
};

export const expose = true;

export default function (anchor) {
  this._anchor = anchor === 1 || anchor === "aabb-center" ? "aabb-center" : "glb-origin";
  this._markDirty();
};
