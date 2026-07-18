export const config = {
  "returnType": "number",
  "description": "Model Z angle in degrees."
};

export const expose = true;

export default function () {
  return this._az;
};
