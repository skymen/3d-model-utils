import {
  ADDON_CATEGORY,
  ADDON_TYPE,
  PLUGIN_TYPE,
  PROPERTY_TYPE,
} from "./template/enums.js";
import _version from "./version.js";
export const addonType = ADDON_TYPE.BEHAVIOR;
export const type = PLUGIN_TYPE.OBJECT;
export const id = "skymen_3d_model_utils";
export const name = "3d model utils";
export const version = _version;
export const minConstructVersion = undefined;
export const author = "skymen";
export const website = "https://www.construct.net";
export const documentation = "https://www.construct.net";
export const description =
  "Model-unit scaling, euler rotation with readback, and glb-origin pivoting for the built-in 3D Model object.";
export const category = ADDON_CATEGORY.OTHER;

export const hasDomside = false;
export const files = {
  extensionScript: {
    enabled: false, // set to false to disable the extension script
    watch: true, // set to true to enable live reload on changes during development
    targets: ["x86", "x64"],
    // you don't need to change this, the build step will rename the dll for you. Only change this if you change the name of the dll exported by Visual Studio
    name: "MyExtension",
  },
  fileDependencies: [],
  remoteFileDependencies: [
    // {
    //   src: "https://example.com/api.js", // Must use https:// or same-protocol // URLs. http:// is not allowed.
    //   type: "" // Optional: "" or "module". Empty string or omit for classic script.
    // }
  ],
  cordovaPluginReferences: [],
  cordovaResourceFiles: [],
};

// categories that are not filled will use the folder name
export const aceCategories = {
  model3dutils: "3D Model Utils",
};

export const info = {
  // icon: "icon.svg",
  // PLUGIN world only
  // defaultImageUrl: "default-image.png",
  Set: {
    // COMMON to all
    CanBeBundled: true,
    IsDeprecated: false,
    GooglePlayServicesEnabled: false,

    // BEHAVIOR only
    IsOnlyOneAllowed: true,

    // PLUGIN world only
    IsResizable: false,
    IsRotatable: false,
    Is3D: false,
    HasImage: false,
    IsTiled: false,
    SupportsZElevation: false,
    SupportsColor: false,
    SupportsEffects: false,
    MustPreDraw: false,

    // PLUGIN object only
    IsSingleGlobal: true,
  },
  // PLUGIN only
  AddCommonACEs: {
    Position: false,
    SceneGraph: false,
    Size: false,
    Angle: false,
    Appearance: false,
    ZOrder: false,
  },
};

export const properties = [
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "scale",
    name: "Scale",
    desc: "Uniform scale in model (glb) units. 1 renders the model at its authored size.",
    options: { initialValue: 1, interpolatable: true },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "x-scale",
    name: "X scale",
    desc: "Per-axis scale multiplier (negative mirrors).",
    options: { initialValue: 1, interpolatable: true },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "y-scale",
    name: "Y scale",
    desc: "Per-axis scale multiplier (negative mirrors).",
    options: { initialValue: 1, interpolatable: true },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "z-scale",
    name: "Z scale",
    desc: "Per-axis scale multiplier (negative mirrors).",
    options: { initialValue: 1, interpolatable: true },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "angle-x",
    name: "Angle X",
    desc: "Model rotation around X, in degrees.",
    options: { initialValue: 0, interpolatable: true },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "angle-y",
    name: "Angle Y",
    desc: "Model rotation around Y, in degrees.",
    options: { initialValue: 0, interpolatable: true },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "angle-z",
    name: "Angle Z",
    desc: "Model rotation around Z, in degrees. The instance's 2D angle composes on top of this.",
    options: { initialValue: 0, interpolatable: true },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "anchor",
    name: "Anchor",
    desc: "Where the instance position anchors the model: the glb file's origin (like Mikal's 3DObject) or the model AABB center (native 3D Model behavior).",
    options: {
      initialValue: "glb-origin",
      items: [
        { "glb-origin": "glb origin" },
        { "aabb-center": "AABB center" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "auto-size",
    name: "Auto size",
    desc: "Drive the instance's width/height/depth from model units x scale. Turn off to control size manually.",
    options: { initialValue: true },
  },
];
