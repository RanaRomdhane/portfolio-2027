# Assets guide

This guide lists every image, video and logo the portfolio needs, with the exact prompts to use. Until a file exists, the site shows a striped placeholder that names the missing file. You don't have to change any code: drop the file at the listed path and restart `npm run dev`.

**Tools**
- **Gemini** (gemini.google.com, image generation) for every still image.
- **Google Flow** (labs.google/flow, *Frames to Video*, Veo) for the videos.

**Format rules**
- Export stills as PNG and convert them to **WebP**. Use squoosh.app, or run `npx sharp-cli -i in.png -o out.webp`.
- Keep each still under about 300 KB.
- Use the exact file names below. All paths are inside `public/`.

---

## 0. The golden rule: one character, many images

Gemini drifts if you describe Bun from scratch every time. Do it this way instead:

1. Generate the **character sheet** (prompt 1A).
2. In the **same chat**, upload that sheet again with every later prompt.
3. Ask for **one change at a time**. Say what changes and what stays: *"Same character, same framing, same lighting. Only change: …"*. Don't rewrite the whole prompt.

---

## 1. Bun the bunny (hero + guide)

### 1A. Character sheet (Gemini, nothing uploaded)
> A cute 3D bunny character in a soft Pixar / Animal Crossing style. Snow-white fluffy fur, blush-pink inner ears, rosy round cheeks, big glossy dark-brown eyes with a white sparkle highlight, small round glasses with thin rose-gold frames, tiny pink nose. Wearing an oversized pastel pink hoodie (#F8C6D7) with a tiny embroidered red heart and a small orange carrot on the chest. Character turnaround sheet on ONE row: front view, three-quarter left, three-quarter right, side view, back view, all the same size, neutral standing pose with paws relaxed. Plain solid pure white background, soft diffused studio lighting, subtle soft contact shadows, highly detailed fur, clean edges. No text, no labels, no watermark.

Keep the best result. You'll reuse it for everything below. Save it as `public/guide/character-sheet.png`. The site doesn't use it; it's your reference.

### 1B. Hero still: the start frame for the video (Gemini, upload 1A)
> Using exactly this bunny character (same face, fur, glasses, pink hoodie), create a front-facing medium shot of the bunny sitting at a small white desk, typing on a rose-gold laptop. The bunny looks straight into the camera with a gentle, friendly smile. Small pastel-pink headphones rest around its neck. On the desk: a tiny potted succulent on the left and a white mug with a small pink heart on the right. Camera at eye level, perfectly centered, symmetric composition. The bunny and laptop fill the middle 55–60% of the frame with plenty of empty space on all sides. Plain pure white background (#FFFFFF) everywhere, including behind and under the desk. Soft, even, shadowless studio lighting. 16:9, 2K. No text, no watermark.

**Follow-ups, one at a time, only if needed:**
- *"Same character, same framing. Only change: remove the shadow under the desk so the background is pure white everywhere."*
- *"Same character, same framing. Only change: make the paws rest on the keyboard instead of floating."*
- *"Same image at 2K resolution, nothing else changed."*

Save it as `public/hero/still.png`. It's the input for the video, not used by the site.

### 1C. Hero video (Google Flow, then Frames to Video)
Use these settings:
- **Start frame:** the 1B image
- **Model:** Veo, highest quality available
- **Length:** 8 s
- **Resolution:** 1080p, 16:9

> Locked-off static camera on a tripod: no zoom, no pan, no camera shake, no cuts. The bunny stays seated at the desk with its paws resting on the laptop the whole time. Slowly, the bunny turns its head and eyes to look toward the LEFT side of the frame, and holds that look for one second. Then it slowly turns its head all the way to look toward the RIGHT side of the frame, and holds for one second. Then it glances up briefly, returns to look straight into the camera with a soft smile, blinks once naturally, and gives a small twitch of one ear. All movements are smooth, slow and gentle. The body, paws, desk, laptop, plant and mug stay perfectly still. The background stays pure white for the entire clip. Soft even studio lighting, no new objects, no text.

**What makes a good take:**
- The camera never moves.
- The background stays white.
- Both head turns are slow and continuous, and each one is followed by a clear pause.

Generate 2–4 takes and keep the best. Download the MP4 and send it to me. I run:
```
npm run build:sprite -- path/to/bunny.mp4
```
This creates `public/hero/sheet.webp` and `public/hero/manifest.json`, which make the hero follow the cursor.

### 1D. Guide avatar loops (Flow, 4 s each)
First, make the portrait in Gemini (upload 1A):
> Same bunny character. Head-and-shoulders portrait, centered, facing the camera, warm happy expression, glasses on, pink hoodie collar visible. Plain solid soft-pink background (#F8D7E3). Soft studio light. Square 1:1, 1024×1024. No text.

Then use that portrait as the **start frame** in Flow, at 4 s and 1:1 (or 16:9, which I'll crop):
- **Idle loop:**
  > Locked static camera. The bunny breathes gently, blinks once slowly, and its ears sway very slightly. Calm, friendly expression, mouth closed. Background stays the same solid pink. Seamless loop: end pose matches start pose. No text.
- **Talking loop:**
  > Locked static camera. The bunny talks warmly to the viewer: mouth opening and closing naturally as if speaking, small friendly nods, eyebrows lifting, happy expression. Ears move a little. Background stays the same solid pink. End pose matches start pose. No text.

Save them as:
- `public/guide/idle.mp4`
- `public/guide/talking.mp4`

Keep each under 1.5 MB. Compress at handbrake.fr with "Web, 480p" if needed.

---

## 2. Stickers (Gemini, upload 1A for the bunny ones)

Use one prompt per sticker. Start each prompt with this style line:
> **Style:** die-cut vinyl sticker with a thick white border all around and a very subtle drop shadow, cute pastel 3D-illustration look, soft lighting, centered, isolated on a plain light grey background (#EEEEEE), square 1:1, no text unless stated.

| File (`public/stickers/…`) | Prompt after the style line |
|---|---|
| `carrot.webp` | A shiny orange carrot with green leaves and three tiny sparkles around it. |
| `heart-nn.webp` | A glossy pink heart with a delicate white neural-network pattern (nodes and lines) on it. |
| `star-wand.webp` | A pastel-yellow star magic wand with a pink ribbon and sparkles. |
| `mug.webp` | A white mug with a pink heart, steam shaped like a little loading spinner, and tiny text on the mug reading "fine-tuning…". |
| `lora-badge.webp` | A rainbow pastel badge with the text "LoRA" in bubbly rounded letters. |
| `bunny-waving.webp` | Same bunny character, full body, waving happily with one paw. |
| `bunny-research.webp` | Same bunny character holding a big magnifying glass, curious expression. |
| `bunny-gpu.webp` | Same bunny character hugging a tiny glowing graphics card (GPU) like a plushie. |
| `bunny-sleep.webp` | Same bunny character asleep on a closed rose-gold laptop, little "z z z". |
| `bunny-grad.webp` | Same bunny character wearing a graduation cap, holding a rolled diploma. |
| `bunny-headphones.webp` | Same bunny character with pink headphones on, eyes closed, vibing. |
| `medal.webp` | A pastel-gold medal with a pink ribbon and the text "96.81%". |

**Cleaning up:**
- Remove the grey background before saving. In Gemini, ask *"Same sticker, transparent background, PNG"*. If that doesn't work, use remove.bg or Photoshop.
- Export each sticker as a 512×512 WebP with transparency.

**Where they appear:**
- The hero uses carrot, heart-nn, star-wand, mug and lora-badge.
- The contact card uses bunny-waving.
- The others are spares for blog posts and the OG image.

---

## 3. New images to make (these replace the old emoji icons)

The site no longer uses emoji. Every spot that had one now shows a line icon or one of your images. These are the images still missing. Until each exists, a clean line icon stands in, so nothing looks broken.

### 3A. Project covers (Gemini)
Start each prompt with the same style line, so the covers match `smart-city.webp`:
> **Style:** cute isometric 3D illustration, soft pastel palette (blush pink #F8D7E3, lilac #CDBDF5, mint #CDEFE2, butter yellow #FFE8A3), rounded shapes, glossy clay-like materials, soft studio lighting, clean light background (#FFF7FA), lots of breathing room, 16:10 aspect, no text, no logos, no watermark.

| File (`public/projects/…`) | Prompt after the style line |
|---|---|
| `anytech.webp` | A big pastel chat bubble shaped like a phone screen, with small product cards (a dress, a lipstick, a sneaker) floating out of it into an open shopping box. A small delivery scooter drives along a dotted path, and a tiny shield with a check mark sits next to the box, standing for "grounded, no made-up prices". |
| `task-prioritizer.webp` | A pastel to-do board with sticky-note cards being sorted by a small glowing robot arm into three stacks (high, medium, low priority, shown with 3, 2 and 1 small hearts). Beside it is a little calendar with time blocks filling in. |

### 3B. Workflow step icons (Gemini, 4 images, same style as your stickers)
Start each prompt with:
> **Style:** a single cute 3D icon object, glossy pastel clay material, soft studio lighting, centered, isolated on a plain light grey background, square 1:1, no text, no border.

| File (`public/icons/…`) | Prompt after the style line |
|---|---|
| `step-data.webp` | A small stack of three rounded pastel-pink database cylinders with tiny sparkles. |
| `step-model.webp` | A soft lilac glossy brain made of connected round nodes, like a cute neural network. |
| `step-evaluate.webp` | A mint magnifying glass held over a tiny bar chart with a check mark. |
| `step-ship.webp` | A butter-yellow cartoon rocket with a pink window, taking off from a small cloud. |

Remove the grey background and export each as a 512×512 transparent WebP, like your stickers.

### 3C. Bun's emotion faces for the "emotion mixer" (Gemini, upload the character sheet, 6 images)
Use this template, changing only the expression:
> Same bunny character as the reference (same fur, glasses and pink hoodie collar). Close-up of the head only, facing the camera, centered, filling 90% of a square frame. Expression: **{EXPRESSION}**. Plain light grey background, soft studio light, square 1:1, no text.

| File (`public/emotions/…`) | {EXPRESSION} |
|---|---|
| `happy.webp` | a big joyful smile, eyes squinting happily, rosy cheeks |
| `sad.webp` | sad, teary eyes, mouth turned down, ears drooping |
| `fearful.webp` | scared, eyes wide open, small open mouth, ears pressed back |
| `angry.webp` | angry, frowning eyebrows, puffed cheeks, small pout |
| `surprised.webp` | surprised, eyes very wide, round "o" mouth, ears straight up |
| `disgusted.webp` | disgusted, nose scrunched, tongue slightly out, one eye squinting |

Remove the background and export each as a 512×512 transparent WebP. The mixer shows the two faces you pick side by side, split down the middle.

---

## 4. Screenshots you take (the most important images)

**How to capture:**
- Use a 1440×900 browser window, light mode, with the browser chrome hidden. In Chrome, open DevTools, press Ctrl+Shift+P and run **"Capture screenshot"**.
- Fill the screens with realistic demo data. Hide real names and emails.
- Save as WebP at about 1440 px wide.

| Project | Files (`public/projects/…`) | What to show |
|---|---|---|
| **TransportAI** | `transportai/dashboard.webp` | Home dashboard with KPIs and charts |
| | `transportai/prediction.webp` | The forecasting page (predicted vs actual chart) |
| | `transportai/assistant.webp` | The RAG chat answering a question, with its sources visible |
| | `transportai/breakdowns.webp` | Breakdown-management list or detail |
| **JobPilot** (you'll add these later) | `jobpilot/dashboard.webp` | The application tracker (kanban or table) |
| | `jobpilot/triage.webp` | Email triage results (classified recruiting emails) |
| | `jobpilot/tailor.webp` | CV tailoring: job offer next to the tailored CV / ATS score |
| **Intelligent IDS** (you'll add these later) | `ids/monitoring.webp` | Real-time monitoring screen |
| | `ids/alerts.webp` | Alerts list with severity colours |
| | `ids/kibana.webp` | A Kibana dashboard |
| **Vision-LLM paper** | `vision-llm/paper.webp` | The first page of the PDF, as a clean image (portrait 4:5) |

TransportAI is a company project, so check with SORETRAK before publishing real screens. If you can't, mock the data.

**Nice extras for blog posts:** the Grad-CAM figure, the Streamlit demo, and the model comparison table from the paper.

---

## 4B. Intelligent IDS screens → `public/projects/ids/monitoring.webp`, `alerts.webp`, `kibana.webp`

**Best option: real screenshots.** Recruiters can tell a generated "screenshot" apart from a real one, and it's your project, so real screens are more convincing. Run the repo (`RanaRomdhane/intelligent-ids`), replay a sample PCAP or the test CSV so the dashboard fills up, and capture three screens: the live monitoring page, the alerts list, and a Kibana dashboard.

**If you can't run it right now**, generate them with the prompts below. Image models write garbled small text, so keep the screens mostly visual. Tell me when you add them and I'll caption them **"Interface mock-up"** so nobody takes them for real captures. Start each prompt with:
> Clean modern web dashboard UI, flat design, light mode, white background with soft grey panels, rounded cards, pastel accents (blush pink #F4A9C3, lilac #CDBDF5, mint #9FDCC4) with red/orange only for danger. Crisp, realistic product-design mock-up, 16:10, 1600×1000, no browser frame, no logos, minimal readable text (short labels only).

| File | Prompt after the style line |
|---|---|
| `monitoring.webp` | A real-time network intrusion monitoring dashboard. Left sidebar with icons. Top row of 4 KPI cards (packets per second, active connections, threats blocked today, model confidence). A large live line chart of network traffic over time with a sudden red spike marked "DDoS". A donut chart of traffic by protocol (TCP, UDP, ICMP, HTTP). A small table of the latest flows with green "normal" and red "attack" badges. |
| `alerts.webp` | A security alerts page of the same dashboard: a list of alert rows with severity pills (Critical red, High orange, Medium yellow, Low grey), attack type (DoS, Brute force, SQL injection, Botnet, Port scan), source IP, timestamp and a "predicted by: Random Forest" chip. Filter chips at the top, and on the right a detail panel for one critical alert with a small bar chart of model probabilities. |
| `kibana.webp` | A Kibana-style analytics dashboard (generic, no Elastic logo): a world map with attack-source dots, a stacked bar chart of attacks per hour by type, a heat-map of destination ports, a metric tile "Total events: 1.2M", and a search bar at the top with a filter query. |

Add them, run `npm run optimize`, and tell me which ones are generated so I add the mock-up label.

---

## 5. Official logos (download, don't generate)

Never generate a fake version of a real logo. Download the official ones from each organisation's website or LinkedIn page. Use a square PNG or WebP with a transparent or white background, at about 256×256.

| File (`public/logos/…`) | Organisation |
|---|---|
| `enicarthage.png` | ENICarthage (National Engineering School of Carthage) |
| `ipeim.png` | IPEI Monastir |
| `soretrak.png` | SORETRAK |
| `dabba-dabba.png` | Sté Dabba Dabba |
| `maram.png` | Maram Company |
| `nvidia.png` | NVIDIA (Deep Learning Institute) |
| `ibm.png` | IBM (SkillsBuild) |

---

## 6. Social preview + misc (Gemini, upload 1A)

| File | Prompt |
|---|---|
| `public/og.jpg` (1200×630) | Same bunny character sitting on a big pastel-pink cloud with a laptop, waving. Soft blush background with faint grid paper texture, small floating hearts, stars and a carrot. Leave the LEFT half empty for text. Wide 1.91:1. No text. *(Then add "Rana Romdhane · AI/ML Engineer" in Canva using the Fraunces font, or send it to me and I'll add the text.)* |
| `public/blog/default-cover.webp` | Cozy pastel desk flat-lay seen from above: an open notebook with doodles of neural networks, a rose-gold laptop, a pink mug, sticky notes, a small carrot plushie. Soft daylight, 16:9, no text. |

---

## 6B. Your name logo (Gemini) → `public/brand/logo-name.webp`

The opening screen shows this logo with your stickers flying in around it. Upload the character sheet so the bunny details match, then use:

> A cute 3D name logo that reads exactly **"Rana Romdhane"** on two lines: "Rana" on top and larger, "Romdhane" underneath. Puffy, rounded bubble letters that look like soft glossy pastel clay or inflated candy. Main colour blush pink (#F4A9C3) with soft lilac (#CDBDF5) shading and creamy white highlights, a thin white outline around the letters and a soft pink drop shadow. Two small fluffy white bunny ears with pink insides pop out of the top of the "R" in "Rana", matching the bunny in the reference image. A tiny glossy pink heart sits at the end of "Romdhane", with three small sparkles around the word. Playful but clean and readable, letters slightly bouncy and not touching. Centered, plain light grey background, wide 3:2 frame with empty space around the logo. No other text, no tagline. Spelling must be exactly R-a-n-a and R-o-m-d-h-a-n-e.

**Check the spelling letter by letter.** Image models often slip here. If something is wrong, reply in the same chat:
*"Same logo, same style. Only fix the spelling: the second word must be R-O-M-D-H-A-N-E."*

**Optional variations, one at a time:**
- *"Same logo, make the letters a bit thicker and rounder."*
- *"Same logo, remove the sparkles, keep the heart."*

**Then:**
1. Remove the background: ask Gemini for *"same logo, transparent background, PNG"*, or use remove.bg.
2. Save it as `public/brand/logo-name.webp`, about 1600 px wide.
3. Run `npm run optimize`.

**Optional square mark** (`public/brand/logo-mark.webp`), useful later for the favicon or nav:
> Same style as this logo: just a big puffy pink letter "R" with the two bunny ears on top and a tiny heart, centered, square 1:1, plain light grey background.

---

## 6C. Writing sticker → `public/stickers/article-protocols.webp`

Shown next to your article "Unraveling the Web of Network Protocols" (Code Spectrum, IEEE Computer Society ENICarthage) in the Education section. Upload the character sheet in the same chat:

> **Style:** die-cut vinyl sticker with a thick white border all around and a very subtle drop shadow, cute pastel 3D-illustration look, soft lighting, centered, isolated on a plain light grey background, square 1:1.
> Same bunny character as the reference (glasses, pink hoodie) sitting on top of an open pastel magazine. Glowing pastel network cables and little envelope-shaped data packets loop around the bunny in a web, linking three small icons: a globe, a server and a laptop. Tiny tags on the cables read "TCP", "IP" and "HTTP" in rounded letters. No other text.

Remove the background and save it as a 512×512 transparent WebP.

## 6D. Language flags → `public/flags/tn.webp`, `gb.webp`, `fr.webp`

These appear next to Arabic, English and French in the Education section. Until they exist, the site shows neat "AR / EN / FR" badges.

- I suggest the **Tunisian flag** for Arabic, since it's your country.
- If you'd rather not tie a language to a country, tell me and I'll keep text badges only for Arabic.
- Make all three the same way, so they match:

> **Style:** a single round button-shaped sticker, glossy pastel 3D (like soft clay), thick white border, subtle drop shadow, centered on a plain light grey background, square 1:1, no text.
> The flag of **{COUNTRY}** printed on the round sticker, colours slightly softened to pastel but still clearly recognisable, with a small shine highlight at the top-left.

Use COUNTRY = Tunisia, then United Kingdom, then France. Check the details:
- Tunisia: a white circle with a red crescent and star, on red.
- UK: the Union Jack.
- France: vertical blue, white and red stripes.

Remove the background and save each as a 256×256 transparent WebP.

---

## 6E. Custom cursor → `public/cursor/…`

The site switches to image mode as soon as `pointer.webp` exists. Until then it keeps the pink dot and ring.
- **Pointer:** your image replaces the dot.
- **Hover:** links and buttons swap it for `hover.webp`.
- **Labels:** a label sticker pops in next to the cursor over cards.
- **Sparkles:** the trail behind the cursor uses `sparkle.webp`.

Missing pieces fall back individually: no hover image means the pointer just grows a little, no label image means no label, and no sparkle image means drawn sparkles.

All are generated in Gemini. Upload the character sheet so the paws and colours match.

**Style line** (start every prompt with it):
> Cute glossy pastel 3D icon, soft clay look, blush pink (#F4A9C3) with lilac (#CDBDF5) shading and white highlights, thin white outline, tiny soft shadow, centered, plain light grey background, square 1:1, no extra text.

| File | Prompt after the style line | Notes |
|---|---|---|
| `pointer.webp` | A classic computer mouse-pointer arrow, chubby and rounded, pointing up and to the **top-left**, with a tiny pair of white bunny ears on its back edge and one small sparkle. | The **tip must sit in the top-left corner** of the image: it's the exact click point. |
| `hover.webp` | The same bunny character's white fluffy **paw** with pink toe beans, one finger pointing up and to the **top-left**, like it's about to tap. | Shown over anything clickable. Fingertip in the top-left corner. |
| `sparkle.webp` | A single four-pointed pastel sparkle star, glowing soft pink and butter yellow (#FFE8A3), no outline. | Used as trail particles, so keep it simple. |

**Label stickers**, shown next to the cursor on hover. Use this template and change only the word:
> Die-cut sticker of a small rounded speech-bubble pill in soft lilac (#CDBDF5) with a thick white border, the word **"{WORD}"** written in chunky bubbly rounded letters in plum (#3B2340), one tiny pink sparkle on the corner, plain light grey background, wide 2:1 frame, no other text.

| File | {WORD} | Appears over |
|---|---|---|
| `label-hi.webp` | hi! | Bun in the hero and the guide button |
| `label-read.webp` | read | the paper, your article, blog posts |
| `label-code.webp` | code | the GitHub project cards |
| `label-view.webp` | view | the case-study galleries |
| `label-drag.webp` | drag me | the hero stickers |
| `label-verify.webp` | verify | the certificates |

Check the spelling in each. Variant: make each label a different pastel (pink, mint, butter, sky) for more variety.

**For all cursor images:**
1. Remove the background (*"same image, transparent background, PNG"*).
2. Export the pointer, paw and sparkle at **128×128** and the labels at **256×128**. The site shows them small (36 px and 72 px wide), so keep shapes chunky and readable.
3. Save them in `public/cursor/` and run `npm run optimize`.
4. Restart `npm run dev`.

---

## 7. Your voice (tour narration)

The tour lines are in `src/content/tour.ts`. With your Fish Audio keys in `.env.local`, run:
```
npm run gen:tour
```
This writes `public/audio/tour/en/01.mp3 … 07.mp3` and the French versions. If an mp3 is missing, the site generates that line live with `/api/tts`. If that fails too, it falls back to the browser's voice.

---

## Checklist

**Done**
- [x] Character sheet, hero still, hero video (turned into the sprite), guide idle and talking loops
- [x] All 12 stickers
- [x] TransportAI screenshots and the paper image
- [x] Logos
- [x] OG image and default blog cover
- [x] 3A project covers (AnyTech, Task Prioritizer) and 3B workflow icons
- [x] 3C emotion faces, 6B name logo and mark, JobPilot screenshots, IDS results chart
- [x] IDS mock-ups (captioned), 6C writing sticker, 6D flags

**Still to make**
- [ ] 6E cursor: `cursor/pointer.webp`, `hover.webp`, `sparkle.webp`, `label-hi/read/code/view/drag/verify.webp`

**Tip:** after adding images, run `npm run optimize`. It converts files that are really JPEG/PNG into true WebP and shrinks large ones, keeping the same names. Back up `public/` first if you want to keep the originals.
