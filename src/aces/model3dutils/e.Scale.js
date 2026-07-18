export const config = {
  "returnType": "number",
  "description": "Uniform scale."
};

export const expose = true;

export default function () {
  return this._scale;
};
