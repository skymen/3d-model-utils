export const config = {
  "returnType": "number",
  "description": "Z scale multiplier."
};

export const expose = true;

export default function () {
  return this._sz;
};
