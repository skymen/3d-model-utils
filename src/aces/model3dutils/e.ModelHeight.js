export const config = {
  "returnType": "number",
  "description": "Model AABB height (Y extent) in glb units, at scale 1."
};

export const expose = true;

export default function () {
  return this._extents[1];
};
