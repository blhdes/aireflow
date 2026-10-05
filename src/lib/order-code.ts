// Public order codes like "AF-7K2M-9QXD-4HTP".
// 12 random characters from a 32-letter alphabet give 60 bits: impossible to guess,
// which matters because the tracking page is reachable with the code alone.
// No 0/O or 1/I so customers can read it over the phone.

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const ORDER_CODE_PATTERN = /^AF-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/;

export function generateOrderCode(): string {
  // 256 is a multiple of 32, so `byte % 32` keeps every character equally likely.
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const chars = Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");
  return `AF-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}
