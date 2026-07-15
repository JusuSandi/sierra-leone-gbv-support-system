const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function block(length: number) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return out;
}

export function generateTrackingCode(): string {
  return `SL-${block(4)}-${block(4)}`;
}
