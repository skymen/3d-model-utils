export const config = {
  "returnType": "number",
  "description": "Model AABB center Z in glb units."
};

export const expose = true;

export default function () {
  return this._center[2];
};
