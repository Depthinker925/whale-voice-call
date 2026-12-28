/**
 * whale-voice-call Live2D vendor entry (browser IIFE).
 *
 * Load order in the browser:
 *   1. Live2D Cubism Core (official live2dcubismcore.min.js) -> window.Live2DCubismCore
 *   2. this vendor (vendor/live2d-vendor.js)                 -> window.__wvcLive2DVendor
 *   3. application code (window.__wvcLive2DVendor.Live2DModel, ...)
 *
 * Live2D Cubism Core is intentionally NOT imported or bundled here. The engine
 * ("untitled-pixi-live2d-engine/cubism") checks for window.Live2DCubismCore at
 * module evaluation time and throws if it is missing. No model files (moc3,
 * textures, motions, expressions, physics, pose) are bundled either.
 *
 * Bundled dependencies (pinned in package.json devDependencies):
 *   - pixi.js 8.19.0
 *   - @pixi/sound 6.2.0 (peer of the engine; used for motion sounds / speak / lip sync)
 *   - untitled-pixi-live2d-engine 1.5.3 (subpath "cubism": Cubism 3/4/5 runtime only)
 */

import * as PIXI from 'pixi.js';
import * as pixiSound from '@pixi/sound';
import * as cubismEngine from 'untitled-pixi-live2d-engine/cubism';

/* Replaced at build time by scripts/build-live2d-vendor.mjs (esbuild define). */
/* global __WVC_VENDOR_VERSIONS__ */

const VENDOR_GLOBAL = '__wvcLive2DVendor';

const vendorInfo = {
  name: 'wvc-live2d-vendor',
  format: 'iife',
  entry: 'untitled-pixi-live2d-engine/cubism',
  versions: __WVC_VENDOR_VERSIONS__,
  requiresGlobalBeforeLoad: 'Live2DCubismCore',
  includesLive2DCubismCore: false,
  includesModels: false,
  exposes: {
    pixi: 'PIXI (namespace of pixi.js@8.19.0)',
    sound: 'pixiSound / sound (@pixi/sound@6.2.0)',
    engine: 'every named export of untitled-pixi-live2d-engine/cubism, spread at top level (Live2DModel, Live2DPlugin, Live2DFactory, configureCubismSDK, cubismReady, startUpCubism, reconfigureCubismSDK, Live2DCubismFramework, config, MotionPriority, ...)',
  },
};

const vendor = {
  /* All named exports of untitled-pixi-live2d-engine/cubism:
   * Live2DModel, Live2DPlugin, Live2DFactory, Live2DLoader, Live2DTransform,
   * InternalModel, CubismInternalModel, CubismModelSettings, ModelSettings,
   * MotionManager, CubismMotionManager, CubismParallelMotionManager,
   * ExpressionManager, CubismExpressionManager, FocusController, MotionState,
   * MotionPriority, MotionPreloadStrategy, MotionManagerOptions (type only),
   * configureCubismSDK, cubismReady, startUpCubism, reconfigureCubismSDK,
   * Live2DCubismFramework (namespace: CubismFramework, CubismModel,
   * CubismEyeBlink, CubismPhysics, CubismExpressionMotion, CubismMotion, ...),
   * FileLoader, XHRLoader, SoundManager, LogLevel, Option, config, logger,
   * VERSION, VOLUME, LOGICAL_WIDTH, LOGICAL_HEIGHT, clamp, rand, MBToByte,
   * copyProperty, copyArray, applyMixins, folderName, remove, resolveURL,
   * normalizeHitAreaDefs, csmDelete, strtod, Constant, ...
   */
  ...cubismEngine,
  PIXI,
  pixiSound,
  sound: pixiSound.sound,
  vendor: vendorInfo,
};

globalThis[VENDOR_GLOBAL] = vendor;
if (typeof window !== 'undefined' && window !== globalThis) {
  window[VENDOR_GLOBAL] = vendor;
}
