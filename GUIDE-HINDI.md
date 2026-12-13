# Sculta Studio — Phone 3D Modeling App (Hindi Guide)

Ye guide Raj ke liye hai. App ka naam **Sculta Studio** hai. Ye tumhare Android phone par chalta hai
aur phone ke andar hi ek poora 3D modeling engine (Sculta) chalta hai — shapes banana, hole karna,
bevel, color, export, sab kuch.

**Version 1.2.0 mein naya kya hai**

- **Samples row** — 6 ready models (steel flange, titanium bolt, copper duct, terracotta mug, forma plaque, beveled box).
  Ek tap mein khulte hain, phir unme colour, hole (cut), bevel sab kar sakte ho.
- 5 naye shapes: **Loft, Screw, Revolve, Tube, Polygon** (v1.1 se).
- 7 naye buttons Edit tab mein: **Pattern line, Pattern circle, Twist, Taper, Unwrap UV, Bisect, Heal mesh**.
- **Import ab pakka hai**: koi bhi GLB/OBJ/STL kholo, app khud mesh theek (heal) karti hai, phir usme
  colour, hole (cut), bevel karke wapas export kar sakte ho.
- **Sync with Instinct** ka section (abhi "not set up" — relay banne ke baad chalu hoga).

---

## 1. Ye app kya hai

- Phone par 3D object banana aur dekhna — bina internet ke bhi.
- Andar wahi engine hai jo tumne bheja tha (github.com/wrong-nebula/sculta), WASM mein, phone ke andar.
- Do tarah se kaam karta hai:
  1. **Haath se** — buttons aur sliders se shape banao.
  2. **AI se** — apni API key daalo (ChatGPT/Gemini/kisi bhi model ki), Hinglish mein likho
     "ek phone stand banao", AI code likhta hai aur phone par model ban jaata hai.
- Teesra darwaza: **bahar ka AI (MCP)** — computer par Claude Desktop ya Cursor jaisa AI is app se
  jud kar model bana sakta hai (neeche step 7).

---

## 2. Install kaise karein

1. `Sculta-Studio-v1.0.apk` file phone par kholo (Google Drive se download karke).
2. Android poochhega "unknown app" — Settings mein **Install unknown apps** allow karo (sirf is file ke liye).
3. Install → **Open**.
4. Pehli baar khulte hi ek chhota sa base plate dikhega — matlab engine chal gaya.

Zaroorat: Android 7 (Nougat) ya usse naya. Tumhara OPPO A6x 5G bilkul theek hai.

---

## 3. Haath se model banana (Shapes tab)

- Neeche **Shapes** tab kholo.
- **Box / Cylinder / Sphere / Cone / Torus / Pipe / Gear / Text** — jo chahiye tap karo, object aa jaayega.
- Neeche doosri row mein bade shapes bhi hain:
  - **Loft** — neeche chowk (square) se upar gol (round) shape, jaise funnel ya stand ka base.
  - **Screw** — asli helical thread wala screw/bolt (Root r, Crest r, Pitch, Turns).
  - **Revolve** — ek profile ko 360° ghumakar bana hua shape, jaise vase, cup, bottle.
  - **Tube** — path par bani hui gol nali, thodi modi hui (Thickness, Height, Bend).
  - **Polygon** — 3 se 12 side wala prism, seedha 2D outline se (Sides, Radius, Height).
- Neeche us object ke **sliders** aate hain:
  - Width / Depth / Height ya Radius / Height — size badlo, model turant badalta hai.
  - Color swatches — rang chuno.
  - Metal / Rough — chamak aur khurdara pan.
  - Position X/Y/Z — object ko aage-peeche, upar-neeche, left-right khiskao.
  - Rotation X/Y/Z — ghumao.
- Sab kuch **millimetre** mein hai (jaise 3D printing/CAD mein hota hai).
- Upar ke buttons: **Fit** (model ko screen mein fit karo), **Grid** (grid on/off), **Wire** (wireframe).

---

## 4. Edit tab (model par kaam)

- **Parts** list mein object chuno.
- **Modify selected**:
  - **Bevel** — kinare gol karo (sharp box ko soft look).
  - **Shell** — andar se khaali karo (jaise dibba).
  - **Subdivide** — smooth/gol karne ke liye.
  - **Smooth / Decimate / Mirror / Array** — chaadar banane, halka karne, mirror, line mein copy.
  - **Duplicate / Delete** — copy ya delete.
- **Neeche doosri row (naye buttons):**
  - **Pattern line** — ek object ki 4 copy seedhi line mein.
  - **Pattern circle** — 6 copy golai mein (jaise fan ke blades).
  - **Twist** — object ko ghuma ke twist do (jaise jalebi).
  - **Taper** — upar se patla karo (jaise tower).
  - **Unwrap UV** — colour/texture lagane ke liye UV kholta hai (export ke liye).
  - **Bisect** — ek plane se seedha kaat do (aadha karo).
  - **Heal mesh** — toota/dirty mesh ko theek karke watertight bana deta hai (neeche import wala part padho).
- **Boolean with a tool shape** — sabse kaam ki cheez:
  - Tool shape (Cylinder/Box/Sphere/Cone) ki size aur position set karo.
  - **Cut** = us shape jitna hissa kaat do (hole).
  - **Union** = jod do.
  - **Intersect** = sirf common hissa rakho.
- **Check model** — kitne vertices/faces, watertight hai ya nahi, volume kitna. (Watertight matlab
  3D print ke liye solid aur band object.)

Upar left mein **undo / redo** arrows hain — galti ho gayi to wapas.

---

## 5. Code tab (jo AI aur engine dono samajhte hain)

App andar se har model ko Sculta-Pipe script mein rakhta hai. Yahan tum khud bhi likh sakte ho:

```
units("mm")
base = box(80, 60, 6) | bevel(all, 2, 2)
post = cyl(8, 50) | move(0, 0, 30)
hole = cyl(6, 80) | move(0, 0, 30)
```

- `base = ...` — har line ek part hai.
- `|` ke baad operations lagte hain: `bevel`, `shell`, `cut`, `union`, `move`, `rot`, `mat` (colour).
- **Run script** dabao — model ban jaayega. Galti hogi to neeche error dikhega.
- Snippets (Rounded box, Hole, Shell, Ring, Twist, Text) tap karke code mein daal sakte ho.

Poori language reference app ke andar hi hai — AI ko bhi wahi di jaati hai.

---

## 6. AI tab — apna ChatGPT/Gemini/kisi bhi model se chalana

App kisi ek company se bandha nahi hai. Jo API key doge, usi se chalega.

### 6.1 Free key (Gemini — sabse aasan)
1. Browser mein `aistudio.google.com` kholo, apne Google account se login.
2. **Get API key** → **Create API key**.
3. Key copy karo.
4. App mein **AI** tab → Provider: **Google Gemini** → API key paste karo.
5. Model: `gemini-2.5-flash` (default). Save khud ho jaata hai.

Gemini ka free tier limited hai (roz kuch requests free). Limit khatam ho to paid key lagti hai —
paise tab lagenge jab tum khud paid key daaloge. Main tumhari marzi ke bina koi paisa nahi lagwaunga.

### 6.2 OpenAI (ChatGPT ki API)
- Provider: **Custom (OpenAI-compatible)**.
- Base URL: `https://api.openai.com/v1`
- Model: `gpt-4o-mini` ya jo tumhare account mein ho.
- Key: platform.openai.com se.
- Ye paid hota hai (chhoti amount per request).

### 6.3 OpenRouter (bahut models, kuch free)
- Provider: **OpenRouter**, key openrouter.ai se.
- Model: jo `:free` par khatam ho (openrouter.ai/models par free filter lagao).

### 6.4 Koi bhi local/other model
- Provider: **Custom**, Base URL apne server ka (jaise `http://192.168.1.5:11434/v1`), model ka naam.

### 6.5 Kaise use karein
- Neeche likho: "Ek chhota robot head banao, rounded, do eyes ke saath" — **Send**.
- AI Sculta code likhta hai, app usko chalata hai, model screen par aa jaata hai.
- Agar engine error deta hai, app wahi error AI ko wapas bhejti hai aur AI sudhaar ke dobara try karta hai
  (3 try tak).
- Neeche ready prompts bhi hain: Phone stand, Rounded box, Hex nut, Small vase, Robot head.

---

## 7. Bahar ka AI (MCP) — computer se phone ko chalana

Ye un logon ke liye hai jo computer par Claude Desktop / Cursor / Cline use karte hain.

1. Phone aur computer **ek hi Wi-Fi** par hon.
2. App kholo → **Files** tab → **Connect an outside AI (MCP)**:
   - Address dikhega jaise `http://192.168.1.23:8737/mcp`
   - Token (secret) bhi dikhega — **Show token** se dekho.
3. Computer par `mcp-bridge.mjs` file rakho (repo ke `tools/` folder mein hai). Node.js installed hona chahiye.
4. Claude Desktop ki config file mein ye daalo
   (`%APPDATA%\Claude\claude_desktop_config.json` Windows par):

```json
{
  "mcpServers": {
    "sculta-phone": {
      "command": "node",
      "args": ["C:\\path\\to\\mcp-bridge.mjs", "http://192.168.1.23:8737/mcp", "TOKEN_YAHAN"]
    }
  }
}
```

5. Claude Desktop restart karo. Ab AI ke paas 6 tools honge:
   `sculta_get_script`, `sculta_eval`, `sculta_set_script`, `sculta_inspect`, `sculta_export`, `sculta_render`.
6. App **khula** rehna chahiye (band karne par server band ho jaata hai).

**Seedhi baat ChatGPT ke baare mein:** ChatGPT ke custom connectors paid plans par hote hain, aur
Plus/Pro mein tools sirf read-only milte hain — likhne wale (model banane wale) tools Business/Enterprise
mein aate hain. Isliye ChatGPT ko MCP se jodne par model banana kaam nahi karega. Uske liye **AI tab**
wala API-key tarika use karo — wahan ChatGPT ki API key daal do, wahi kaam karega.

---

## 8. Export (Files tab)

### Samples (ready models)

Files tab mein sabse upar **Samples** row hai. Chhe taiyar model:

| Sample | Kya hai |
|---|---|
| **Steel flange** | engineering wala round flange plate |
| **Titanium bolt** | thread wala bolt |
| **Copper duct** | moda hua duct/pipe |
| **Terracotta mug** | handle wala mug |
| **Forma plaque** | likhai/plaque jaisa board |
| **Beveled box** | gol kinaro wala dabba |

Kisi bhi sample par tap karo — model turant khul jaayega. Phir tum usme **colour** (Shapes tab),
**cut/bevel/pattern** (Edit tab) kar sakte ho aur **export** bhi. Ye tumhare apne model jaisa hi hai.

Agar sample ka mesh toota mile to app pehle jaisa hi khud heal kar deti hai.

Banaya hua model in formats mein save kar sakte ho — file phone ke **Downloads/ScultaStudio** folder mein jaati hai:

| Format | Kahan kaam aata hai |
|---|---|
| **GLB** | Blender, Unreal, Unity, web 3D viewer, AI tools |
| **STL** | 3D printing |
| **OBJ** | purane 3D software |
| **STEP** | CAD software (engineering) |
| **3MF** | modern 3D printing |
| **PNG render** | studio-style 4-view/iso photo (share karne ke liye) |
| **SVG drawing** | 2D technical drawing |
| **Project** | app ka apna project save |

**Import** bhi hota hai: GLB / OBJ / STL file phone se kholo, wo model ke andar aa jaayegi.

### Import ke baare mein zaroori baat (auto-heal)

Internet se download ki hui 3D file aksar **tooti/khuli** hoti hai (watertight nahi). Aisi file par seedha
hole (cut) ya bevel karne se engine mana kar deta hai.

Isliye app ab khud samajh jaata hai: import karte hi mesh check hota hai, aur agar toota hua ho to
app khud **remesh (heal)** laga deti hai aur bolti hai *"mesh healed (remesh)"*. Uske baad tum us
import ki hui cheez par **colour, cut, bevel, decimate** sab kar sakte ho aur wapas export kar sakte ho.

Agar kabhi phir "non-manifold" error aaye to Edit tab mein **Heal mesh** dabao — mesh theek ho jaayega
(shape thoda simple ho sakta hai, kyunki remesh mesh ko dobara banata hai).

---

## 8b. Instinct se model lana (Sync)

Files tab mein **Sync with Instinct** section hai. Jab ye set ho jaayega tab:

- **Relay URL** — Instinct ka address.
- **Read token** — chhota secret code (sirf tumhare paas).
- **Device ID** — app khud banata hai (jaise `phone-fc23ed409a2d`), yahi pehchaan hai tumhare phone ki.
- **Pull now** — naya model turant kheench lo.

App khulte hi aur har 30 second mein khud check karti hai. Naya model aaya to screen par ban jaata hai
aur "Naya model aaya" dikhta hai.

Abhi ye **"not set up"** dikhega — matlab relay abhi banaya nahi gaya. Jab tum haan bologe tab ye
live hoga aur tab tum Telegram par Instinct se kehkar model phone par bana sakoge.
(Dhyan: sirf model ka code sync hota hai, import ki hui GLB/OBJ file nahi.)

**Projects on this phone**: Save project se model phone mein save hota hai, baad mein tap karke khul jaata hai.
(Dhyan: import ki hui GLB/OBJ/STL file project ke saath save nahi hoti — dobara import karni padegi.)

---

## 9. Dhyan rakhne wali baatein

- **Bade model phone par bhaari hote hain.** 50–100 hazaar triangles tak theek chalta hai; usse zyada
  par ghumane mein lag ho sakta hai. Zaroorat ho to **Decimate** use karo.
- **AI galti kar sakta hai.** Model galat bane to dobara bolo "thoda chhota karo" ya Code tab mein khud sudharo.
  AI ka code hamesha engine check karta hai, isliye crash nahi hota — error dikh jaata hai.
- **AI ka kharcha:** free tier (Gemini) mein roz thodi limit free hai. Paid key daalne par per-request paisa
  lagega — wo tumhari marzi hai, app khud kabhi paisa nahi lagwata.
- **Internet:** app ka 3D hissa bina internet chalta hai. Sirf AI tab aur MCP ko net/Wi-Fi chahiye.
- **License:** engine GPL-3.0 hai. Khud use karne mein koi dikkat nahi. Agar aage kisi ko bechna ho to
  app ka source code bhi dena padega (GPL ka niyam).
- **Data:** tumhare model phone par hi rehte hain. AI tab use karne par sirf tumhara prompt us company ko
  jaata hai jiski key tumne daali hai.

---

## 10. Shortcut: pehla model 2 minute mein

1. App kholo → Shapes → **Box** → sliders se 80 x 60 x 8 karo.
2. Edit → **Bevel** → kinare gol.
3. Edit → Boolean → **Cylinder** → Radius 6 → **Cut** → beech mein hole.
4. Files → **STL** → file Downloads/ScultaStudio mein save.
5. Bas — 3D print ke liye ready model.

## 8. Library: 158 ready-made objects (naya)

**Library** tab kholo. Wahan 158 taiyar objects hain, 13 category mein:

Vehicles, Space, House, Furniture, Kitchen, Electronics, Tools, Toys, Mechanical, Boxes, Stands, Tags, Phone accessories.

- Upar search box hai: `stand`, `car`, `mug`, `gear` type karo, list turant filter ho jayegi.
- Category chip (jaise `Kitchen`) dabao to sirf usi category ke objects dikhenge.
- Object ke **naam** par tap = woh object akela khul jayega (purana scene hat jayega).
- Object ke saath wale **+** par tap = woh object aapke current scene mein add ho jayega (naam clash ho to app khud naya naam de dega).
- Har object asli script se banta hai, baked mesh nahi. Matlab kholne ke baad uske parts ko bevel, cut, colour, move sab kar sakte ho.
- Har object watertight hai (test kiya gaya), isliye 3D print ke liye bhi theek hai.

Ye objects jaan-boojh kar simple low-poly (toy/blocky) hain, Blender jaisi detail nahi. Detail chahiye to usi object par AI se kaam karwa lo, ya Edit tab se bevel/subsurf lagao.

## 9. Do ya zyada parts ko jodna (Join / Group) (naya)

**Edit** tab kholo. Parts list mein har part ke aage ek chhota checkbox (tick) hai.

- **Join (union)**: do ya zyada parts tick karo, phir **Join (union)** dabao. App unko ek hi solid bana deta hai (`add()` boolean). Purane parts script mein `_join1`, `_join2` naam se chhup jate hain, isliye undo se wapas aa sakte ho.
- **Group as one**: tick karke **Group as one** dabao. Parts alag rehte hain, lekin ek naam (`grp1`) ke neeche ek item ki tarah dikhte hain, aur export (GLB) mein bhi ek hi group node banta hai.
- **Ungroup all**: saare group hata deta hai.
- **Clear ticks**: sirf tick hataata hai, model ko chhuta nahi.

Kab kya use karein: agar do parts ko ek hi solid banana hai (jaise phone stand ka base + back, taaki print mein ek piece aaye) to **Join**. Agar sirf scene mein saath rakhna hai (jaise car ke chaar wheel) to **Group**.

## 10. AI tab ka model (zaroori fix)

Purani version mein default Gemini model `gemini-2.5-flash` tha, jise Google ne naye keys ke liye band kar diya hai (404 error). Ab:

- Default model `gemini-flash-lite-latest` hai, jo hamesha chalne wala alias hai.
- **Check model list** button aapki key ke saare available models dikhata hai (datalist mein).
- Agar aap koi purana/band model likh do, app khud naye model par switch kar jata hai aur Hinglish mein bata deta hai: "Model ... band ho gaya tha, ab ... chal raha hai."

## 11. Colour aur export (naya)

Har part ka apna colour aur material hota hai. Part editor mein:

- **Swatch row** (8 ready colours) aur uske baad **asli colour picker** - koi bhi rang chuno.
- **Material presets**: Metal, Plastic, Wood, Glass, Rubber, Matte, Gloss. Glass alpha 0.4 aur transmission 0.85 set karta hai, isliye lens/glass jaise parts saaf dikhte hain.
- **Metal / Rough / Alpha sliders** - preset ke baad fine tuning ke liye.
- Library ka object kholne par picker us part ka asli rang dikhata hai (script se padh kar), default rang nahi.

Colour script mein `mat(...)` ke roop mein likha jata hai, isliye save, load, undo aur script reload ke baad bhi bana rehta hai.

Export mein colour:

| Format | Colour |
|---|---|
| GLB | Haan (baseColorFactor per material) |
| STEP | Haan (COLOUR_RGB per material) |
| 3MF | Haan (per-part basematerials, app khud add karta hai) |
| OBJ | Haan - OBJ ke saath ek `.mtl` file bhi save hoti hai, dono ko saath rakho |
| STL | Nahi - STL format mein colour hota hi nahi, sirf geometry |

STL sirf 3D print ke liye geometry hai. Colour chahiye to GLB, 3MF ya OBJ+MTL use karo.
