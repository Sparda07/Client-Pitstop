const imgOk = (s) => (/^(\/img\/[\w.-]+|https:\/\/.+)$/.test(s) ? s : "");
const money = (v) => Math.max(0, Math.round(Number(v) || 0));
export const clean = (v, n) => String(v ?? "").trim().slice(0, n);

// [name, category, price, qty, img, description, cost]
export const productFields = (b) => [
  clean(b.name, 120), clean(b.category, 60), clean(b.price, 40), Math.max(0, Math.floor(Number(b.qty) || 0)),
  imgOk(String(b.img || "").slice(0, 300)), clean(b.desc, 500), money(b.cost),
];
export const variantList = (arr) =>
  (Array.isArray(arr) ? arr.slice(0, 60) : [])
    .map((v) => ({
      id: Number(v.id) || 0, color: clean(v.color, 40), version: clean(v.version, 40), price: clean(v.price, 40),
      cost: v.cost === "" || v.cost == null ? null : money(v.cost),
      qty: Math.max(0, Math.floor(Number(v.qty) || 0)), img: imgOk(String(v.img || "").slice(0, 300)),
    }))
    .filter((v) => v.color || v.version);

// Bangladesh mobile: 01XXXXXXXXX (accepts +880 / 880 prefix)
export const normPhone = (v) => {
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("880")) d = "0" + d.slice(3);
  return /^01[3-9]\d{8}$/.test(d) ? d : "";
};
