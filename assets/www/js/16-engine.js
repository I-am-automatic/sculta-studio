// Sculta WASM engine wrapper: evaluate the pipe script and export files.
import { loadSculta } from '../vendor/sculta/edge.mjs';

export class Engine {
  async init() {
    const url = new URL('../vendor/sculta/sculta.wasm', import.meta.url).href;
    this.engine = await loadSculta(url);
    this.spec = this.engine.spec();
    return this;
  }

  _session(assets) {
    const s = this.engine.createSession();
    for (const a of assets || []) {
      try {
        s.insertAsset(a.name, a.bytes);
      } catch (e) {
        // keep going: the script may not reference this asset
        console.warn('asset insert failed', a.name, e);
      }
    }
    return s;
  }

  // Evaluate the script and return invariants plus a GLB of the whole scene.
  build(script, assets) {
    const s = this._session(assets);
    try {
      const obs = s.eval(script, { strict: true });
      const glb = s.exportSceneBytes('glb');
      return { obs, glb: new Uint8Array(glb).slice().buffer };
    } finally {
      s.free();
    }
  }

  // Export one file format. Returns {bytes:Uint8Array|string, ext, mime}.
  exportFile(script, assets, format, opts = {}) {
    const s = this._session(assets);
    try {
      s.eval(script, { strict: true });
      const fmt = String(format).toLowerCase();
      if (fmt === 'svg') {
        return { bytes: s.exportSceneSvg(), ext: 'svg', mime: 'image/svg+xml' };
      }
      if (fmt === 'png') {
        const png = s.exportScenePngBytes(opts.size || 900, opts.view || 'iso');
        return { bytes: png, ext: 'png', mime: 'image/png' };
      }
      const bytes = s.exportSceneBytes(fmt);
      const mime = {
        glb: 'model/gltf-binary',
        stl: 'model/stl',
        obj: 'text/plain',
        step: 'application/step',
        '3mf': 'model/3mf'
      }[fmt] || 'application/octet-stream';
      return { bytes, ext: fmt, mime };
    } finally {
      s.free();
    }
  }
}
