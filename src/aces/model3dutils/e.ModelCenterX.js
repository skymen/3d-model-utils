export const config = {
  "returnType": "number",
  "description": "Model AABB center X in glb units."
};

export const expose = true;

export default function () {
  return this._center[0];
};
