export const config = {
  "returnType": "number",
  "description": "Model AABB center Y in glb units."
};

export const expose = true;

export default function () {
  return this._center[1];
};
