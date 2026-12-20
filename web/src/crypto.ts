import type { Library } from './types'

interface Sealed { kdf: { salt: string; iterations: number; hash: string }; iv: string; data: string }
const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

/** Same scheme as scripts/build-site.js: PBKDF2 -> AES-256-GCM. Nothing readable ships unencrypted. */
export async function unlock(passphrase: string): Promise<Library> {
  const sealed: Sealed = await (await fetch('payload.json', { cache: 'no-store' })).json()
  const enc = new TextEncoder()
  const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: b64(sealed.kdf.salt), iterations: sealed.kdf.iterations, hash: sealed.kdf.hash },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'],
  )
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(sealed.iv) }, key, b64(sealed.data))
  return JSON.parse(new TextDecoder().decode(plain))
}
