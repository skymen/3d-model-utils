export const config = {
  "returnType": "number",
  "description": "Model X angle in degrees."
};

export const expose = true;

export default function () {
  return this._ax;
};
