/**
 * seed-grow Worker — receives a POST from iOS Shortcut (or other client),
 * authenticates with a shared secret, then commits a new seed .md file
 * to seeds/posts/ via the GitHub Contents API.
 *
 * Required env / secrets (set in Cloudflare Dashboard → Settings → Variables):
 *   GITHUB_TOKEN  (secret) — fine-grained PAT, this repo only, Contents: read and write
 *   SEED_SECRET   (secret) — shared passcode required from caller
 *   GITHUB_OWNER          — e.g. "jasonj326"
 *   GITHUB_REPO           — e.g. "jasonj326"
 *   GITHUB_BRANCH         — e.g. "main"
 *
 * Request body (JSON):
 *   {
 *     secret:        string  (required — must match SEED_SECRET)
 *     body:          string  (required — seed body markdown)
 *     ts:            string  (optional — ISO timestamp; defaults to "now" in Taipei TZ)
 *     tags:          string | string[]  (optional — comma/space-separated or array;
 *                                         year tag y<YYYY> is always added automatically)
 *     derived_from:  string  (optional — parent seed ID like "2021-12-31-mrps365")
 *     images:        string | string[]  (optional — up to 4 base64 JPEGs or GIFs, 4 MB in
 *                                         total; a string holds one image per line)
 *   }
 *
 * Images: the repo is public, so the Worker strips EXIF / XMP / IPTC (GPS location, device,
 * time) from every JPEG, whatever the client did. From a GIF it strips comments and XMP and
 * keeps the animation. Text and images land in ONE commit.
 *
 * Success response (201):
 *   { ok: true, id, path, commit_url }
 *
 * Error responses (400/401/405/502):
 *   { ok: false, error }
 *
 * Changelog:
 *   1.2.0 — accept animated GIFs in `images`
 *   1.1.0 — accept photos (`images`); text-only requests take the same path as before
 *   1.0.0 — text seeds
 */

const VERSION = "1.2.0";
const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 1024 * 1024; // per JPEG
const MAX_TOTAL_BYTES = 4 * 1024 * 1024; // all images; one GIF may use all of it
const IMAGE_DIR = "seeds/assets";

export default {
  async fetch(request, env) {
    if (request.method === "GET") {
      return jsonOk({ ok: true, worker: "seed-grow", version: VERSION });
    }
    if (request.method !== "POST") {
      return jsonError(405, "Method not allowed — use POST");
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return jsonError(400, "Invalid JSON body");
    }

    if (!payload.secret || payload.secret !== env.SEED_SECRET) {
      return jsonError(401, "Invalid or missing secret");
    }

    const body = String(payload.body || "").trim();
    if (!body) {
      return jsonError(400, "Missing 'body' field");
    }

    let images;
    try {
      images = parseImagesInput(payload.images).map(cleanImage);
    } catch (err) {
      return jsonError(400, err.message);
    }

    // Timestamp + ID (date + HHMMSS for human-readability + collision avoidance)
    const ts = isValidIso(payload.ts) ? payload.ts : taipeiNow();
    const date = ts.slice(0, 10);                 // YYYY-MM-DD
    const time = ts.slice(11, 19).replace(/:/g, ""); // HHMMSS
    const id = `${date}-${time}`;
    const path = `seeds/posts/${id}.md`;

    // Tags: always include y<year>, plus user-supplied (deduped)
    const year = date.slice(0, 4);
    const userTags = parseTagsInput(payload.tags);
    const tags = [`y${year}`, ...userTags.filter((t) => t !== `y${year}`)];

    // Frontmatter + body
    const fm = ["---", `id: ${id}`, `ts: ${ts}`, "tags:"];
    for (const t of tags) fm.push(`  - ${t}`);
    const derivedFrom = String(payload.derived_from || "").trim();
    if (derivedFrom) fm.push(`derived_from: ${derivedFrom}`);
    fm.push("---", "", body, "");
    const imageFiles = images.map(({ ext, base64 }, i) => ({ path: `${IMAGE_DIR}/${id}-${i + 1}.${ext}`, base64 }));
    for (const f of imageFiles) fm.push(`![](/${f.path})`, "");
    const fileContent = fm.join("\n");

    if (imageFiles.length) {
      try {
        const commitUrl = await commitFiles(env, `Grow: seed ${id}`, [
          { path, text: fileContent },
          ...imageFiles,
        ]);
        return jsonOk({ ok: true, id, path, images: imageFiles.length, commit_url: commitUrl }, 201);
      } catch (err) {
        console.error("seed-grow commit failed:", err.message);
        return jsonError(502, err.message);
      }
    }

    // Text only: PUT to GitHub Contents API
    const owner = env.GITHUB_OWNER;
    const repo = env.GITHUB_REPO;
    const branch = env.GITHUB_BRANCH || "main";
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

    const ghRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "seed-grow-worker",
      },
      body: JSON.stringify({
        message: `Grow: seed ${id}`,
        content: utf8ToBase64(fileContent),
        branch,
      }),
    });

    if (!ghRes.ok) {
      const errText = await ghRes.text();
      return jsonError(
        502,
        `GitHub API ${ghRes.status}: ${errText.slice(0, 300)}`,
      );
    }
    const result = await ghRes.json();
    return new Response(
      JSON.stringify({
        ok: true,
        id,
        path,
        commit_url: result.commit && result.commit.html_url,
      }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  },
};

function jsonError(status, message) {
  return new Response(JSON.stringify({ ok: false, error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function jsonOk(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function isValidIso(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(s);
}

// Format current time as ISO with Taipei (UTC+8) offset
function taipeiNow() {
  const now = new Date();
  const tp = new Date(now.getTime() + 8 * 3600 * 1000);
  const Y = tp.getUTCFullYear();
  const M = String(tp.getUTCMonth() + 1).padStart(2, "0");
  const D = String(tp.getUTCDate()).padStart(2, "0");
  const h = String(tp.getUTCHours()).padStart(2, "0");
  const m = String(tp.getUTCMinutes()).padStart(2, "0");
  const s = String(tp.getUTCSeconds()).padStart(2, "0");
  return `${Y}-${M}-${D}T${h}:${m}:${s}+08:00`;
}

// Accept tags as array or comma/space-separated string
function parseTagsInput(input) {
  if (!input) return [];
  const arr = Array.isArray(input)
    ? input
    : String(input).split(/[,\s]+/);
  return arr.map((s) => String(s).trim()).filter(Boolean);
}

// UTF-8 safe base64 encoding (handles CJK)
function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

// ─── Images ──────────────────────────────────────────────────

// Accept images as an array, or as one string with one base64 image per line
function parseImagesInput(input) {
  if (!input) return [];
  const list = (Array.isArray(input) ? input : String(input).split(/\r?\n/))
    .map((s) => String(s).trim().replace(/^data:image\/\w+;base64,/, ""))
    .filter(Boolean);
  // Line-wrapped base64 looks like many tiny "images"
  if (list.length > MAX_IMAGES && !list.slice(1).some((s) => s.startsWith("/9j/") || isGif(s))) {
    throw new Error("Images are line-wrapped — set Line Breaks to None in Base64 Encode");
  }
  if (list.length > MAX_IMAGES) throw new Error(`Too many images — ${MAX_IMAGES} at most`);
  const total = list.reduce((sum, s) => sum + (s.length / 4) * 3, 0);
  if (total > MAX_TOTAL_BYTES) {
    throw new Error(`Images are ${(total / 1048576).toFixed(1)} MB in total — ${MAX_TOTAL_BYTES / 1048576} MB at most`);
  }
  return list;
}

function isGif(b64) {
  return b64.startsWith("R0lGODlh") || b64.startsWith("R0lGODdh"); // "GIF89a" / "GIF87a"
}

function cleanImage(b64, index) {
  return isGif(b64)
    ? { ext: "gif", base64: cleanGif(b64, index) }
    : { ext: "jpg", base64: cleanJpeg(b64, index) };
}

// Decode base64 to a binary string, or return null when it is not valid. The built-in
// decoder costs a tenth of the CPU time that a regular expression check does.
function tryDecode(b64) {
  if (b64.length % 4 !== 0 || b64.includes(" ")) return null;
  try { return atob(b64); } catch { return null; }
}

// Return the GIF (base64) without comments and XMP, and nothing after the end marker.
// The frames are copied as they are, so the animation does not change.
function cleanGif(b64, index) {
  const label = `Image ${index + 1}`;
  const bin = tryDecode(b64);
  if (bin === null) throw new Error(`${label} is not valid base64`);
  const at = (i) => {
    if (i >= bin.length) throw new Error(`${label} is a damaged GIF`);
    return bin.charCodeAt(i);
  };
  const colorTable = (flags) => (flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0);
  // Return the position after the zero byte that ends a chain of sub-blocks
  const skipChain = (i) => { for (let n; (n = at(i)) !== 0; ) i += n + 1; return i + 1; };

  let out = "";
  let copied = 0;
  let i = 13 + colorTable(at(10));
  for (let block; (block = at(i)) !== 0x3b; ) {
    if (block === 0x2c) {
      i = skipChain(i + 11 + colorTable(at(i + 9)));
    } else if (block === 0x21) {
      const kind = at(i + 1);
      const end = skipChain(i + 2);
      // Loop count and color profile are the only application data a picture needs
      const app = bin.slice(i + 3, i + 3 + at(i + 2));
      const isNeeded = /^(NETSCAPE2\.0|ANIMEXTS1\.0|ICCRGBG1012)$/.test(app);
      if (kind === 0xfe || (kind === 0xff && !isNeeded)) {
        out += bin.slice(copied, i);
        copied = end;
      }
      i = end;
    } else {
      throw new Error(`${label} is a damaged GIF`);
    }
  }
  if (copied === 0 && i + 1 === bin.length) return b64;
  return btoa(out + bin.slice(copied, i + 1));
}

// Return the JPEG (base64) without EXIF, XMP, IPTC and comments. Only the header is
// decoded; the pixel data stays base64 so the Worker stays inside its CPU limit.
function cleanJpeg(b64, index) {
  const label = `Image ${index + 1}`;
  if (!b64.startsWith("/9j/")) throw new Error(`${label} is not a JPEG or GIF — convert it to JPEG first`);
  if (tryDecode(b64) === null) throw new Error(`${label} is not valid base64`);
  if ((b64.length / 4) * 3 > MAX_IMAGE_BYTES) throw new Error(`${label} is over ${MAX_IMAGE_BYTES / 1048576} MB — resize it first`);

  let bytes = decodeBase64(b64.slice(0, 131072));
  let head = readJpegHeader(bytes);
  if (!head) {
    bytes = decodeBase64(b64);
    head = readJpegHeader(bytes);
  }
  if (!head) throw new Error(`${label} is a damaged JPEG`);

  // The kept tail starts on a 3-byte boundary, so its base64 can be reused as is
  const tailAt = Math.ceil(head.scanAt / 3) * 3;
  const kept = [0xff, 0xd8];
  const [first, ...others] = head.segments;
  const isJfif = first && first[1] === 0xe0;
  if (isJfif) pushAll(kept, first);
  if (head.orientation > 1) pushAll(kept, orientationSegment(head.orientation));
  for (const seg of isJfif ? others : head.segments) pushAll(kept, seg);
  const bridge = bytes.subarray(head.scanAt, tailAt);
  // JPEG allows 0xFF fill bytes before a marker; use them to reach the 3-byte boundary
  while ((kept.length + bridge.length) % 3 !== 0) kept.push(0xff);
  pushAll(kept, bridge);

  const tail = b64.slice((tailAt / 3) * 4);
  // A second picture (HDR gain map, thumbnail) can follow the first with its own metadata
  if (base64Includes(tail, "Exif\0\0")) {
    throw new Error(`${label} still carries metadata — turn off Preserve Metadata in Convert Image`);
  }
  return btoa(bytesToBinary(kept)) + tail;
}

// Split a JPEG header into the segments worth keeping. Returns null when the scan
// data is not reached (header longer than `b`, or not a JPEG).
function readJpegHeader(b) {
  const segments = [];
  let orientation = 1;
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    if (b[i + 1] === 0xff) { i++; continue; }
    const marker = b[i + 1];
    if (marker === 0xda) return { segments, orientation, scanAt: i };
    const end = i + 2 + ((b[i + 2] << 8) | b[i + 3]);
    if (end > b.length) return null;
    const seg = b.subarray(i, end);
    const isApp = marker >= 0xe0 && marker <= 0xef;
    const isIcc = marker === 0xe2 && ascii(seg, 4, 11) === "ICC_PROFILE";
    if (marker === 0xe1 && ascii(seg, 4, 4) === "Exif") orientation = exifOrientation(seg);
    // Keep JFIF (E0), color profile, Adobe color info (EE) and all non-APP segments
    if (marker !== 0xfe && (!isApp || marker === 0xe0 || marker === 0xee || isIcc)) segments.push(seg);
    i = end;
  }
  return null;
}

// Orientation is the one EXIF field the picture needs, or it may show sideways
function exifOrientation(seg) {
  const t = seg.subarray(10); // skip marker, length and "Exif\0\0"
  const le = t[0] === 0x49;
  const u16 = (o) => (le ? t[o] | (t[o + 1] << 8) : (t[o] << 8) | t[o + 1]);
  const u32 = (o) => (le ? u16(o) + u16(o + 2) * 65536 : u16(o) * 65536 + u16(o + 2));
  const ifd = u32(4);
  const count = u16(ifd) || 0;
  for (let n = 0; n < count; n++) {
    const at = ifd + 2 + n * 12;
    if (at + 12 > t.length) break;
    if (u16(at) === 0x0112) {
      const v = u16(at + 8);
      return v >= 1 && v <= 8 ? v : 1;
    }
  }
  return 1;
}

// A minimal EXIF segment that holds the orientation tag and nothing else
function orientationSegment(value) {
  return [
    0xff, 0xe1, 0x00, 0x22, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // APP1, length 34, "Exif\0\0"
    0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, // big-endian TIFF, IFD0 at 8
    0x00, 0x01, 0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, value, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00,
  ];
}

function pushAll(target, source) {
  for (let i = 0; i < source.length; i++) target.push(source[i]);
}
function ascii(b, at, n) {
  let out = "";
  for (let i = at; i < at + n && i < b.length; i++) out += String.fromCharCode(b[i]);
  return out;
}
function bytesToBinary(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return bin;
}
function decodeBase64(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
// Find ASCII text inside base64 without decoding it: text can start at 3 alignments
function base64Includes(b64, text) {
  return [0, 1, 2].some((shift) => {
    const encoded = btoa("\0".repeat(shift) + text);
    const from = Math.ceil((shift * 8) / 6);
    const to = Math.floor(((shift + text.length) * 8) / 6);
    return b64.includes(encoded.slice(from, to));
  });
}

// ─── Storage: GitHub ─────────────────────────────────────────
// The only code that knows where images live. To move them (for example to R2),
// change this function and IMAGE_DIR.

// Write all files in one commit, so a seed never goes live without its photos
async function commitFiles(env, message, files) {
  const branch = env.GITHUB_BRANCH || "main";
  const api = async (method, path, body) => {
    const res = await fetch(`https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/git/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "seed-grow-worker",
      },
      body: typeof body === "string" || body === undefined ? body : JSON.stringify(body),
    });
    if (!res.ok) {
      const err = new Error(`GitHub API ${res.status}: ${(await res.text()).slice(0, 300)}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  };

  const tree = await Promise.all(files.map(async (f) => {
    const entry = { path: f.path, mode: "100644", type: "blob" };
    if (f.text !== undefined) return { ...entry, content: f.text };
    // base64 needs no JSON escaping; building the string by hand saves CPU time
    const blob = await api("POST", "blobs", `{"encoding":"base64","content":"${f.base64}"}`);
    return { ...entry, sha: blob.sha };
  }));

  for (let attempt = 1; ; attempt++) {
    const parent = (await api("GET", `ref/heads/${branch}`)).object.sha;
    const base = (await api("GET", `commits/${parent}`)).tree.sha;
    const newTree = await api("POST", "trees", { base_tree: base, tree });
    const commit = await api("POST", "commits", { message, tree: newTree.sha, parents: [parent] });
    try {
      await api("PATCH", `refs/heads/${branch}`, { sha: commit.sha });
      return commit.html_url;
    } catch (err) {
      // Someone else pushed in between (often the seeds.json job): build on the new tip
      if (attempt >= 3 || (err.status !== 422 && err.status !== 409)) throw err;
    }
  }
}
