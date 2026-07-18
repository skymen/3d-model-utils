// Minimal quaternion/vector helpers (glMatrix-compatible formulas).

// quat.fromEuler(out, x, y, z) with glMatrix's default "zyx" order, degrees —
// the same convention the engine's SetRotationEuler uses internally.
export function quatFromEulerZYX(out, x, y, z) {
  const halfToRad = (0.5 * Math.PI) / 180.0;
  x *= halfToRad;
  y *= halfToRad;
  z *= halfToRad;
  const sx = Math.sin(x);
  const cx = Math.cos(x);
  const sy = Math.sin(y);
  const cy = Math.cos(y);
  const sz = Math.sin(z);
  const cz = Math.cos(z);
  out[0] = sx * cy * cz - cx * sy * sz;
  out[1] = cx * sy * cz + sx * cy * sz;
  out[2] = cx * cy * sz - sx * sy * cz;
  out[3] = cx * cy * cz + sx * sy * sz;
  return out;
}

// Z-axis rotation quaternion from an angle in RADIANS (matches the engine's
// quat.setAxisAngle(axisZ, worldInfo.GetAngle()) composition of the 2D angle)
export function quatFromZAngle(out, rad) {
  const h = rad * 0.5;
  out[0] = 0;
  out[1] = 0;
  out[2] = Math.sin(h);
  out[3] = Math.cos(h);
  return out;
}

// out = a * b
export function quatMultiply(out, a, b) {
  const ax = a[0],
    ay = a[1],
    az = a[2],
    aw = a[3];
  const bx = b[0],
    by = b[1],
    bz = b[2],
    bw = b[3];
  out[0] = ax * bw + aw * bx + ay * bz - az * by;
  out[1] = ay * bw + aw * by + az * bx - ax * bz;
  out[2] = az * bw + aw * bz + ax * by - ay * bx;
  out[3] = aw * bw - ax * bx - ay * by - az * bz;
  return out;
}

// rotate vec3 by quaternion
export function vec3TransformQuat(out, a, q) {
  const qx = q[0],
    qy = q[1],
    qz = q[2],
    qw = q[3];
  const x = a[0],
    y = a[1],
    z = a[2];
  // t = 2 * cross(q.xyz, v)
  let uvx = qy * z - qz * y;
  let uvy = qz * x - qx * z;
  let uvz = qx * y - qy * x;
  uvx *= 2;
  uvy *= 2;
  uvz *= 2;
  out[0] = x + qw * uvx + (qy * uvz - qz * uvy);
  out[1] = y + qw * uvy + (qz * uvx - qx * uvz);
  out[2] = z + qw * uvz + (qx * uvy - qy * uvx);
  return out;
}
