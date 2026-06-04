/** خلط ثابت اليوم (نفس البذرة = نفس الترتيب) — مناسب لوضع «المغامرة». */
export function seedShuffle(items, seedString) {
  if (!items?.length) return items;
  let seed = 2166136261;
  const s = String(seedString ?? "dalni");
  for (let i = 0; i < s.length; i++) {
    seed ^= s.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const out = [...items];
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 0xffffffff;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
