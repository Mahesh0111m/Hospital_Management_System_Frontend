// EncryptAndDecrypt.js
const BASE64_KEY = "qB1tY1g6p1mCkFg5qKu1c9m7qZ+0r2Y8z3fL1jN7cXo=";
const IV_LENGTH = 12;

// ---------- Helper Functions ----------
function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++)
    binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

async function importKey() {
  const raw = base64ToArrayBuffer(BASE64_KEY);
  return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

// Always convert AAD (string) to Uint8Array safely
function toAAD(aad) {
  if (!aad) return new Uint8Array(); // empty BufferSource
  if (typeof aad === "string") return new TextEncoder().encode(aad);
  if (aad instanceof Uint8Array || ArrayBuffer.isView(aad)) return aad;
  throw new Error("Invalid AAD format. Must be string or Uint8Array.");
}

// ---------- Encrypt ----------
export async function encrypt(obj, aad) {
  const key = await importKey();
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const plain = new TextEncoder().encode(JSON.stringify(obj));

  const algorithm = {
    name: "AES-GCM",
    iv: iv,
    additionalData: toAAD(aad), // ✅ ensure proper BufferSource
    tagLength: 128,
  };

  const cipherBuffer = await crypto.subtle.encrypt(algorithm, key, plain);

  const combined = new Uint8Array(iv.byteLength + cipherBuffer.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(cipherBuffer), iv.byteLength);

  return arrayBufferToBase64(combined.buffer);
}

// ---------- Decrypt ----------
export async function decrypt(base64IvCipher, aad) {
  try {
    const key = await importKey();
    const all = new Uint8Array(base64ToArrayBuffer(base64IvCipher));
    const iv = all.slice(0, IV_LENGTH);
    const cipher = all.slice(IV_LENGTH);

    const algorithm = {
      name: "AES-GCM",
      iv: iv,
      additionalData: toAAD(aad),
      tagLength: 128,
    };

    const plainBuffer = await crypto.subtle.decrypt(
      algorithm,
      key,
      cipher.buffer
    );

    return JSON.parse(new TextDecoder().decode(new Uint8Array(plainBuffer)));
  } catch (err) {
    console.error("❌ Decryption failed:", err);
    console.error("🔹 base64IvCipher:", base64IvCipher);
    throw err; // rethrow to handle in caller
  }
}     
