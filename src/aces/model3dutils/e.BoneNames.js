export const config = {
  "returnType": "string",
  "description": "All bone/joint names of the attached model as a JSON array string."
};

export const expose = true;

export default function () {
  return JSON.stringify(this._utilsBoneNames());
};
