# Sculta Studio

A 3D modeling app for Android phones, built on the open-source [Sculta](https://github.com/wrong-nebula/sculta)
engine (pure-Rust, compiled to a ~1.3 MB WebAssembly module that runs inside the app).

Everything the engine does happens on the phone: solid primitives, booleans, bevels, shells,
subdivision, lofts, threads, 3D text, decimation, studio renders, and export to GLB / STL / OBJ /
STEP / 3MF / SVG. No server, no account.

Two ways to drive it:

- **Hands** — a touch UI: add shapes, drag sliders, cut holes, bevel, colour, export.
- **Library** — 213 ready-made objects in 13 categories (vehicles, space, house, furniture,
  kitchen, electronics, tools, toys, mechanical, boxes, stands, tags, phone accessories), each a
  watertight engine script you can open, edit or drop into your scene. Search by name, filter by
  category.
- **AI** — paste an API key for any model (Google Gemini, OpenAI, OpenRouter, or any
  OpenAI-compatible endpoint), describe the object in plain words, and the agent writes
  Sculta-Pipe code, builds it on screen, reads back the engine's errors and fixes them.
- **Outside AI (MCP)** — the app also runs a small MCP server on the local Wi-Fi, so a desktop
  client (Claude Desktop, Cursor, Cline) can read the model, test code, build on the phone,
  export and render.

## Colours and materials

Every part carries its own colour and material, written into the script as `mat(...)`, so it
survives save, load and export. The part editor has the swatch row, a real colour picker, and
material presets (metal, plastic, wood, glass, rubber, matte, gloss) with sensible
metalness/roughness/alpha values, plus sliders when you want to go finer.

Colour travels into GLB (baseColorFactor) and STEP (COLOUR_RGB). 3MF, OBJ and STL are written by
the engine as geometry only, so those three carry no colour.

## Joining parts

Tick two or more parts in Edit and use **Join (union)** for a real boolean merge into one solid,
or **Group as one** to keep them separate but bundled under one name (which also becomes a group
node in the GLB export).

## Screenshots

| View | Edit | AI | Files |
|---|---|---|---|
| ![model](docs/shot-model.png) | ![edit](docs/shot-edit.png) | ![ai](docs/shot-ai.png) | ![files](docs/shot-files.png) |

## Build

Requirements: Linux, JDK 17, Android build-tools 34 and platform 35 (command line tools are
enough, no Gradle), Node 18+ for the MCP bridge.

```bash
tools/fetch-vendor.sh          # three.js + sculta-3d into assets/www/vendor
./build.sh                     # -> Sculta-Studio-v1.0.apk
```

`build.sh` expects the SDK at `$HOME/sdk` (`android-14/` = build-tools, `android-35/android.jar`);
override with `ANDROID_SDK=/path ./build.sh`.

## How it fits together

```
MainActivity (Java)                     WebView (assets/www)
├─ serves assets over https://appassets.androidplatform.net
├─ file picker  -> <input type=file>    index.html + js/app.js   UI, state, undo
├─ saveFile()   -> Downloads/ScultaStudio
└─ McpServer    -> JSON-RPC on :8737    js/engine.js   sculta-3d WASM (eval + export)
                                        js/viewer.js   three.js viewport (GLB in, pixels out)
                                        js/model.js    parts -> Sculta-Pipe script
                                        js/ai.js       Gemini / OpenAI-compatible transport
```

The Sculta-Pipe script is the single source of truth. The UI edits parts, `model.js` renders
them to a script, the WASM engine evaluates it and exports a GLB, and three.js displays that GLB.

## MCP tools

| Tool | What it does |
|---|---|
| `sculta_get_script` | read the script on the phone |
| `sculta_eval` | test code without touching the screen |
| `sculta_set_script` | replace the model and show it |
| `sculta_inspect` | verts, faces, watertightness, volume |
| `sculta_export` | save glb/stl/obj/step/3mf/svg on the phone |
| `sculta_render` | studio PNG render saved on the phone |

Desktop clients talk stdio; `tools/mcp-bridge.mjs` forwards to the phone:

```json
{
  "mcpServers": {
    "sculta-phone": {
      "command": "node",
      "args": ["C:\\path\\to\\mcp-bridge.mjs", "http://192.168.1.23:8737/mcp", "<token from the app>"]
    }
  }
}
```

The address and token are shown in the app under **Files → Connect an outside AI (MCP)**.
Requests are authenticated with `Authorization: Bearer <token>`; the server only listens on the
local network and stops when the app is closed.

## Notes and limits

- **GPL-3.0.** The Sculta WASM engine is GPL-3.0-or-later, so this app is distributed under the
  same licence (see `LICENSE`). Personal use is unaffected; publishing or selling the app means
  publishing its source too.
- AI features need the user's own API key. Free tiers exist (Google AI Studio); paid keys cost
  money. The key is stored in the phone's local storage and only sent to the provider the user picks.
- MCP clients on desktop: ChatGPT connectors do not allow write tools on consumer plans, so the
  in-app API-key route is the main path; MCP is for clients that allow writes.
- The phone build is a WebView shell. It needs Android 7+ and a WebView with WebAssembly
  (any phone from ~2017 onwards).

## Licence

GPL-3.0-or-later. Third-party: Sculta (GPL-3.0), three.js (MIT), AndroidX-free plain WebView code.
