<img src="./src/icon.svg" width="100" /><br>
# 3d model utils
<i>Model-unit scaling, euler rotation with readback, and glb-origin pivoting for the built-in 3D Model object.</i> <br>
### Version 1.0.0.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/skymen/3d-model-utils/releases/download/skymen_3d_model_utils-1.0.0.0.c3addon/skymen_3d_model_utils-1.0.0.0.c3addon)
<br>
<sub> [See all releases](https://github.com/skymen/3d-model-utils/releases) </sub> <br>

#### What's New in 1.0.0.0
- **Added:** initial version

<sub>[View full changelog](#changelog)</sub>

---
<b><u>Author:</u></b> skymen <br>
<sub>Made using [CAW](https://marketplace.visualstudio.com/items?itemName=skymen.caw) </sub><br>

## Table of Contents
- [Usage](#usage)
- [Examples Files](#examples-files)
- [Properties](#properties)
- [Actions](#actions)
- [Conditions](#conditions)
- [Expressions](#expressions)
---
## Usage
To build the addon, run the following commands:

```
npm i
npm run build
```

To run the dev server, run

```
npm i
npm run dev
```

## Examples Files

---
## Properties
| Property Name | Description | Type |
| --- | --- | --- |
| Scale | Uniform scale in model (glb) units. 1 renders the model at its authored size. | float |
| X scale | Per-axis scale multiplier (negative mirrors). | float |
| Y scale | Per-axis scale multiplier (negative mirrors). | float |
| Z scale | Per-axis scale multiplier (negative mirrors). | float |
| Angle X | Model rotation around X, in degrees. | float |
| Angle Y | Model rotation around Y, in degrees. | float |
| Angle Z | Model rotation around Z, in degrees. The instance's 2D angle composes on top of this. | float |
| Anchor | Where the instance position anchors the model: the glb file's origin (like Mikal's 3DObject) or the model AABB center (native 3D Model behavior). | combo |
| Auto size | Drive the instance's width/height/depth from model units x scale. Turn off to control size manually. | check |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Set anchor | Set what the instance position anchors: the glb file origin or the model AABB center. | Anchor             *(combo)* <br> |
| Set auto size | Enable or disable driving the instance size from model units x scale. | Enable             *(boolean)* <br> |
| Set rotation | Set the model rotation (euler degrees, zyx order). The instance's 2D angle composes on top. | X             *(number)* <br>Y             *(number)* <br>Z             *(number)* <br> |
| Set scale | Set the uniform scale (model units). | Scale             *(number)* <br> |
| Set X angle | Set the model rotation around X (degrees). | Angle             *(number)* <br> |
| Set X scale | Set the X scale multiplier (negative mirrors). | X scale             *(number)* <br> |
| Set Y angle | Set the model rotation around Y (degrees). | Angle             *(number)* <br> |
| Set Y scale | Set the Y scale multiplier (negative mirrors). | Y scale             *(number)* <br> |
| Set Z angle | Set the model rotation around Z (degrees). Consider using the instance's 2D angle for Z-facing instead. | Angle             *(number)* <br> |
| Set Z scale | Set the Z scale multiplier (negative mirrors). | Z scale             *(number)* <br> |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| Is model ready | True once the attached 3D model has loaded and its bounds were measured. |  |
| On model ready | Triggered once the attached 3D model has loaded and its model-unit bounds were measured. |  |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| BoneNames | All bone/joint names of the attached model as a JSON array string. | string |  | 
| BoneX | World X of a live posed bone/node (0 if not found). | number | Bone *(string)* <br> | 
| BoneY | World Y of a live posed bone/node (0 if not found). | number | Bone *(string)* <br> | 
| BoneZ | World Z of a live posed bone/node (0 if not found). | number | Bone *(string)* <br> | 
| ModelCenterX | Model AABB center X in glb units. | number |  | 
| ModelCenterY | Model AABB center Y in glb units. | number |  | 
| ModelCenterZ | Model AABB center Z in glb units. | number |  | 
| ModelDepth | Model AABB depth (Z extent) in glb units, at scale 1. | number |  | 
| ModelHeight | Model AABB height (Y extent) in glb units, at scale 1. | number |  | 
| ModelWidth | Model AABB width (X extent) in glb units, at scale 1. | number |  | 
| Scale | Uniform scale. | number |  | 
| XAngle | Model X angle in degrees. | number |  | 
| XScale | X scale multiplier. | number |  | 
| YAngle | Model Y angle in degrees. | number |  | 
| YScale | Y scale multiplier. | number |  | 
| ZAngle | Model Z angle in degrees. | number |  | 
| ZScale | Z scale multiplier. | number |  | 


---
## Changelog

**1.0.0.0**
- **Added:** initial version

**0.0.0.0**
- **Added:** Initial release.
