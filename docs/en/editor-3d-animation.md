# Animate 3D clips and set up rigs

Use **Animation** to author 3D clips. Use **IK / Rig** to draw a manual skeleton, link a mesh or inspect an imported rig. The 3D timeline belongs to the scene you are editing.

## Animate with 3D clips

1. Open **Animation** and choose **+ Clip**. Select a model node, primitive, scene camera or light. In the key controls, choose one of its supported channels.
2. Put the playhead at the first pose and use **Set Key** or the property diamond. Move the playhead, change the value and set another key. Use the transport beneath the viewport to sample the result.
3. Use **Timeline** for playback, **Dope Sheet** to work across keyed objects and properties, and **Curve Editor** for numeric tracks. Switch clips to edit a different set of keys in the same scene.
4. When an imported asset provides a native clip, use **Native animation** to select it and configure its range, speed, loop and pose-time controls. Native animation can own transform channels. Check the channel picker to see which properties can be keyed in the Chorono clip.

Cameras can animate supported position, aim, roll and projection values. If a 3D scene is contained in a 2D layer, apply the edited clip to the layer and keep the outer 2D layer motion on the 2D timeline.

## Draw and bind a 3D skeleton

1. Open **IK / Rig** and choose **Add Bone** in **Manual skeleton**. Use a front or side view to place the root, joints and tip, then press Enter to finish the chain.
2. Select a joint in the viewport or in **Skeleton**. Use the Move gizmo to adjust it. Check the chain from another view before you link it.
3. Choose **Link Model** and pick an editable native mesh. Open the **Native rig** controls and choose **Bend active bone** to check deformation. Choose **End bend test** when done. The test pose is temporary. Choose **Apply & return** and save to retain the linked skeleton and its Skin modifier.

![The IK / Rig workspace showing the linked skeleton and native bend test](../../public/docs/screenshots/v060-3d-rig-skin.jpg "Use Bend active bone to check deformation and End bend test to return to the rest pose.")

The v0.6.0 native Skin workflow covers rig setup and static pose tests. Keep the Chorono project for the editable rig. Its [GLB export](editor-3d-export.md) captures the evaluated mesh pose.

## Test an imported rig

1. Import a skinned model and choose **IK / Rig**. Select a joint in **Skeleton** and use **Motion Rig** to test local FK rotation.
2. Open **Face Rig**, choose a mesh with morph targets and adjust its blend-shape weights.
3. Select a tip bone with a bone parent and open **IK**. Enable **Preview IK** and adjust chain length, influence and target offset. In a two-bone chain, use the pole offset to inspect the bend direction.
4. Use **Reset test pose** to clear FK, morph and IK preview changes. **Wire Parameters** is the source-editing control for eligible exposed joint inputs. Its changes are saved with the scene.

![The Animation workspace showing the robot rig and IK settings for the selected joint](../../public/docs/screenshots/v060-3d-animation.jpg "Select a joint and use the pose controls to inspect the IK result before saving your animation.")

[Export](editor-3d-export.md) delivers the current pose through its GLB profile.
