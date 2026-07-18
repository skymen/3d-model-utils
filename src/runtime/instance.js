import { id, addonType } from "../../config.caw.js";
import AddonTypeMap from "../../template/addonTypeMap.js";
import {
  quatFromEulerZYX,
  quatFromZAngle,
  quatMultiply,
  vec3TransformQuat,
} from "./mat3d.js";

// ============================================================================
// 3D Model Utils — a behavior for the built-in "3D model" (Model3D) plugin
// restoring the UX of unit-based 3D addons:
//
//  - model-unit scaling: width/height/depth are driven from the model's own
//    (glb) AABB × a scale factor, instead of Model3D's layout-size fitting
//  - euler rotation with readback (XAngle/YAngle/ZAngle expressions) — the
//    behavior owns the authoritative angles and pushes a quaternion
//  - anchor modes: "glb origin" (the model rotates/sits around the file's
//    own origin, like Mikal's 3DObject) or native "AABB center"
//
// The model's AABB is recovered at runtime from Model3D's normalization data
// (norm = S(1/L)·T(−center), aspect = extents/L) — no sidecar data needed.
// Internal access: the behavior subclass-patches C3.Plugins.Model3D.Instance
// to capture the internal runtime from its constructor, with
// globalThis.sdk_runtime (Empty Shell / compat addon) as fallback. Editor
// side is intentionally untouched — sizes correct themselves at runtime.
// ============================================================================

// glb → imported-model coordinate basis signs (Y mirror: C3 is Y-down).
// Flip a sign here if a model's pivot compensation is mirrored on an axis.
const BASIS_SIGN = [1, -1, 1];

let capturedInternalRuntime = null;
let model3dPatched = false;

function tryPatchModel3D() {
  if (model3dPatched) return;
  const C3 = typeof self !== "undefined" && self.C3;
  const M = C3 && C3.Plugins && C3.Plugins.Model3D;
  if (!M || !M.Instance) return;
  const Orig = M.Instance;
  M.Instance = class Model3DUtilsCaptured extends Orig {
    constructor(inst, props) {
      super(inst, props);
      if (!capturedInternalRuntime && this._runtime)
        capturedInternalRuntime = this._runtime;
      // publish the internal runtime under the conventional name unless
      // something else (Empty Shell, the Mikal compat addon, ...) did already
      if (capturedInternalRuntime && globalThis.sdk_runtime === undefined)
        globalThis.sdk_runtime = capturedInternalRuntime;
    }
  };
  model3dPatched = true;
}

tryPatchModel3D();

// --- bone access via the engine's shared AnimatedMesh class ---------------
// animatedModel.js constructs meshes with `new globalThis.AnimatedMesh(
// meshData, e, model)` — resolved at call time, so a subclass patch lets us
// register each model's AnimatedMeshData list. meshData.GetBoneData()
// returns the CACHED, live-posed Bone array the animation updates every
// frame (public Bone methods: GetName/UpdateWorldMatrix/GetWorldMatrix).
const modelMeshDatas = new WeakMap(); // AnimatedModel -> [AnimatedMeshData]
let animatedMeshPatched = false;

function tryPatchAnimatedMesh() {
  if (animatedMeshPatched) return;
  const Orig = globalThis.AnimatedMesh;
  if (!Orig) return;
  globalThis.AnimatedMesh = class AnimatedMeshUtilsCaptured extends Orig {
    constructor(meshData, e, model) {
      super(meshData, e, model);
      if (model && meshData) {
        let list = modelMeshDatas.get(model);
        if (!list) modelMeshDatas.set(model, (list = []));
        list.push(meshData);
      }
    }
  };
  animatedMeshPatched = true;
}

tryPatchAnimatedMesh();

let warnedNotModel3D = false;

export default function (parentClass) {
  return class Model3DUtilsInstance extends parentClass {
    constructor() {
      super();

      // state (ACE files read/write these fields directly)
      this._scale = 1;
      this._sx = 1;
      this._sy = 1;
      this._sz = 1;
      this._ax = 0;
      this._ay = 0;
      this._az = 0;
      this._anchor = "glb-origin";
      this._autoSize = true;

      this._boundsReady = false;
      this._extents = [0, 0, 0]; // glb units
      this._center = [0, 0, 0]; // glb units
      this._dirty = true;
      this._disabledForever = false;
      this._csdk = null; // the attached Model3D internal SDK instance
      this._lastAnimatedModel = undefined; // for detecting runtime model swaps
      this._lastAngle = null; // instance 2D angle at last apply
      this._tmpQuat = [0, 0, 0, 1];
      this._tmpQuat2 = [0, 0, 0, 1];
      this._tmpVec = [0, 0, 0];

      const properties = this._getInitProperties();
      if (properties) {
        this._scale = properties[0];
        this._sx = properties[1];
        this._sy = properties[2];
        this._sz = properties[3];
        this._ax = properties[4];
        this._ay = properties[5];
        this._az = properties[6];
        const anchorProp = properties[7];
        this._anchor =
          anchorProp === 1 || anchorProp === "aabb-center"
            ? "aabb-center"
            : "glb-origin";
        this._autoSize = properties[8] !== false;
      }

      tryPatchModel3D();
      tryPatchAnimatedMesh();
      // tick2 runs after events/behaviors so same-frame changes apply cleanly
      this._setTicking2(true);
    }

    // ================= CAW event helpers (template) ========================
    _trigger(method) {
      this.dispatch(method);
      super._trigger(self.C3[AddonTypeMap[addonType]][id].Cnds[method]);
    }

    on(tag, callback, options) {
      if (!this.events[tag]) this.events[tag] = [];
      this.events[tag].push({ callback, options });
    }

    off(tag, callback) {
      if (this.events[tag]) {
        this.events[tag] = this.events[tag].filter(
          (event) => event.callback !== callback
        );
      }
    }

    dispatch(tag) {
      if (this.events[tag]) {
        this.events[tag].forEach((event) => {
          if (event.options && event.options.params) {
            const fn = self.C3[AddonTypeMap[addonType]][id].Cnds[tag];
            if (fn && !fn.call(this, ...event.options.params)) return;
          }
          event.callback();
          if (event.options && event.options.once)
            this.off(tag, event.callback);
        });
      }
    }

    _markDirty() {
      this._dirty = true;
    }

    // ======================= internal access ===============================
    _utilsInternalRuntime() {
      return capturedInternalRuntime || globalThis.sdk_runtime || null;
    }

    _utilsResolveSdkInst() {
      if (this._csdk || this._disabledForever) return this._csdk;
      const rt = this._utilsInternalRuntime();
      if (!rt) return null; // no Model3D constructed anywhere yet — retry
      let sdk = null;
      try {
        const inst = rt.GetInstanceByUID(this.instance.uid);
        sdk = inst ? inst.GetSdkInstance() : null;
      } catch (e) {
        sdk = null;
      }
      if (!sdk) return null;
      // sanity: is this actually a Model3D instance?
      const M = self.C3 && self.C3.Plugins && self.C3.Plugins.Model3D;
      if (M && M.Instance && !(sdk instanceof M.Instance)) {
        this._disabledForever = true;
        if (!warnedNotModel3D) {
          warnedNotModel3D = true;
          console.warn(
            "[3D Model Utils] behavior attached to a non-3D-model object — disabled."
          );
        }
        return null;
      }
      this._csdk = sdk;
      return sdk;
    }

    // Read the model AABB (glb units) from the normalization data:
    // norm = S(1/L)·T(−center), aspect = extents/L
    _utilsReadBounds() {
      const sdk = this._csdk;
      if (!sdk) return false;
      let am = null;
      try {
        am = sdk._animatedModel || null;
      } catch (e) {}
      if (!am) return false; // model not loaded yet
      try {
        const norm = am.GetNormalizationMatrix();
        const aspect = am.GetNormalizationAspect();
        if (!norm || !aspect || !norm[0]) return false;
        const L = 1 / norm[0];
        this._center = [
          -norm[12] * L * BASIS_SIGN[0],
          -norm[13] * L * BASIS_SIGN[1],
          -norm[14] * L * BASIS_SIGN[2],
        ];
        this._extents = [aspect.x * L, aspect.y * L, aspect.z * L];
      } catch (e) {
        return false;
      }
      this._lastAnimatedModel = am;

      // Configure the instance so layout size maps 1:1 onto the model AABB:
      // stretch mode (the only mode that doesn't auto-overwrite depth) with
      // middle origins (AABB centered on the position).
      try {
        this.instance.axisScaleMode = "stretch";
      } catch (e) {}
      try {
        const Acts = self.C3.Plugins.Model3D.Acts;
        if (Acts && Acts.SetOrigin) sdk.CallAction(Acts.SetOrigin, 1, 1, 1);
      } catch (e) {}

      this._boundsReady = true;
      this._dirty = true;
      this._trigger("OnModelReady");
      return true;
    }

    // ======================= apply =========================================
    _utilsApply() {
      const inst = this.instance;
      const S = this._scale;
      const e = this._extents;

      // --- size (signed multipliers mirror) ---
      if (this._autoSize) {
        try {
          inst.width = S * this._sx * e[0];
          inst.height = S * this._sy * e[1];
          const depth = Math.abs(S * this._sz) * e[2];
          const wi = this._csdk && this._csdk.GetWorldInfo();
          if (wi) {
            if (typeof wi.SetDepth === "function") wi.SetDepth(depth);
            else if (typeof wi.SetZHeight === "function") wi.SetZHeight(depth);
          }
        } catch (err) {}
      }

      // --- rotation (behavior euler -> quaternion; the instance's 2D angle
      // composes on top inside the engine, so it is NOT baked in here) ---
      const q = quatFromEulerZYX(this._tmpQuat, this._ax, this._ay, this._az);
      try {
        inst.setQuaternion(q[0], q[1], q[2], q[3]);
      } catch (err) {}

      // --- anchor (pivot) ---
      // Model3D renders the AABB center at (position + offset). To anchor the
      // glb origin instead, offset by the rotated, scaled AABB center. The
      // offset is world-space, so the FULL render rotation (2D angle × our
      // quaternion) applies to it.
      try {
        if (this._anchor === "glb-origin") {
          const angle = inst.angle || 0; // radians
          const qz = quatFromZAngle(this._tmpQuat2, angle);
          const qTotal = quatMultiply(this._tmpQuat2, qz, q);
          const v = this._tmpVec;
          v[0] = S * this._sx * this._center[0] * BASIS_SIGN[0];
          v[1] = S * this._sy * this._center[1] * BASIS_SIGN[1];
          v[2] = S * this._sz * this._center[2] * BASIS_SIGN[2];
          vec3TransformQuat(v, v, qTotal);
          inst.offsetX = v[0];
          inst.offsetY = v[1];
          inst.offsetZ = v[2];
          this._lastAngle = angle;
        } else {
          inst.offsetX = 0;
          inst.offsetY = 0;
          inst.offsetZ = 0;
          this._lastAngle = null;
        }
      } catch (err) {}

      this._dirty = false;
    }

    // ======================= bones =========================================
    _utilsMeshDatas() {
      let am = null;
      try {
        am = this._csdk && this._csdk._animatedModel;
      } catch (e) {}
      return (am && modelMeshDatas.get(am)) || null;
    }

    // Skinned joints first, then regular nodes (the mesh datas ARE the nodes)
    _utilsFindBoneOrNode(name) {
      const list = this._utilsMeshDatas();
      if (!list) return null;
      for (const md of list) {
        let bones = null;
        try {
          bones = md.GetBoneData();
        } catch (e) {}
        if (bones) {
          for (const b of bones) {
            try {
              if (b.GetName() === name) return b;
            } catch (e) {}
          }
        }
      }
      for (const md of list) {
        try {
          if (md.GetName() === name) return md;
        } catch (e) {}
      }
      return null;
    }

    _utilsBoneNames() {
      const list = this._utilsMeshDatas();
      if (!list) return [];
      const names = [];
      const seen = new Set();
      for (const md of list) {
        let bones = null;
        try {
          bones = md.GetBoneData();
        } catch (e) {}
        if (!bones) continue;
        for (const b of bones) {
          try {
            const n = b.GetName();
            if (!seen.has(n)) {
              seen.add(n);
              names.push(n);
            }
          } catch (e) {}
        }
      }
      return names;
    }

    // World position of a live posed bone/node. The render maps imported
    // model coords p through: world = pos + offset + R_total·(k ∘ (p − c))
    // with k = scale multipliers and c the imported AABB center.
    getBoneWorldPosition(name) {
      if (!this._boundsReady) return null;
      const obj = this._utilsFindBoneOrNode(name);
      if (!obj) return null;
      try {
        obj.UpdateWorldMatrix(true, false);
      } catch (e) {}
      let m = null;
      try {
        m = obj.GetWorldMatrix();
      } catch (e) {
        return null;
      }
      if (!m) return null;
      const inst = this.instance;
      const S = this._scale;
      // imported center = glb center folded back through the basis signs
      const cx = this._center[0] * BASIS_SIGN[0];
      const cy = this._center[1] * BASIS_SIGN[1];
      const cz = this._center[2] * BASIS_SIGN[2];
      const v = this._tmpVec;
      v[0] = S * this._sx * (m[12] - cx);
      v[1] = S * this._sy * (m[13] - cy);
      v[2] = S * this._sz * (m[14] - cz);
      const q = quatFromEulerZYX(this._tmpQuat, this._ax, this._ay, this._az);
      const qz = quatFromZAngle(this._tmpQuat2, inst.angle || 0);
      const qTotal = quatMultiply(this._tmpQuat2, qz, q);
      vec3TransformQuat(v, v, qTotal);
      const baseZ =
        (inst.totalZ ?? inst.totalZElevation ?? inst.zElevation ?? inst.z ?? 0) +
        (inst.offsetZ || 0);
      return [
        inst.x + (inst.offsetX || 0) + v[0],
        inst.y + (inst.offsetY || 0) + v[1],
        baseZ + v[2],
      ];
    }

    _utilsBoneAxis(name, axis) {
      const p = this.getBoneWorldPosition(name);
      return p ? p[axis] : 0;
    }

    // ======================= per-tick ======================================
    _tick2() {
      if (this._disabledForever) return;
      if (!this._utilsResolveSdkInst()) return;
      if (!this._boundsReady) {
        if (!this._utilsReadBounds()) return;
      }

      // model swapped at runtime (loadModel replaces _animatedModel)?
      // -> remeasure bounds on the new model
      try {
        const am = this._csdk._animatedModel;
        if (am && am !== this._lastAnimatedModel) {
          this._boundsReady = false;
          if (!this._utilsReadBounds()) return;
        }
      } catch (e) {}

      // re-apply when our state changed, or when the 2D angle moved while
      // anchoring at the glb origin (the pivot offset must rotate with it)
      if (
        this._dirty ||
        (this._anchor === "glb-origin" &&
          this._lastAngle !== null &&
          (this.instance.angle || 0) !== this._lastAngle)
      ) {
        this._utilsApply();
      }
    }

    _release() {
      this._csdk = null;
      super._release();
    }

    _saveToJson() {
      return {
        s: this._scale,
        sx: this._sx,
        sy: this._sy,
        sz: this._sz,
        ax: this._ax,
        ay: this._ay,
        az: this._az,
        an: this._anchor,
        as: this._autoSize,
      };
    }

    _loadFromJson(o) {
      if (!o) return;
      this._scale = o.s ?? 1;
      this._sx = o.sx ?? 1;
      this._sy = o.sy ?? 1;
      this._sz = o.sz ?? 1;
      this._ax = o.ax ?? 0;
      this._ay = o.ay ?? 0;
      this._az = o.az ?? 0;
      this._anchor = o.an ?? "glb-origin";
      this._autoSize = o.as !== false;
      this._markDirty();
    }
  };
}
