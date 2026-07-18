export const config = {
  "returnType": "number",
  "description": "World Z of a live posed bone/node (0 if not found).",
  "params": [
    {
      "id": "name",
      "name": "Bone",
      "desc": "Bone or node name.",
      "type": "string"
    }
  ]
};

export const expose = true;

export default function (name) {
  return this._utilsBoneAxis(name, 2);
};
