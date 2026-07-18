export const config = {
  "returnType": "number",
  "description": "Model Y angle in degrees."
};

export const expose = true;

export default function () {
  return this._ay;
};
