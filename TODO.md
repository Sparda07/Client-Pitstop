# পরে করার কাজ

সব ফিচারের কাজ শেষ হলে এগুলো একসাথে করা হবে।

## ১. ইমেইল চালু করা (Resend)
বাধ্যতামূলক না: ইমেইল ছাড়াও সব অর্ডার ও বুকিং admin-এ আসে। কোড তৈরি আছে। এই সেটআপ না হওয়া পর্যন্ত আসল ইমেইল যাবে না, তবে সাইট ঠিকমতো চলবে।
- [ ] [resend.com](https://resend.com)-এ একাউন্ট খোলা (সম্ভব হলে ক্লায়েন্টের ইমেইল দিয়ে)
- [ ] Domains → Add Domain-এ নিজের ডোমেইন দেওয়া, তারপর Resend যে DNS রেকর্ডগুলো দেখায় সেগুলো ডোমেইনের DNS-এ বসানো
- [ ] API Keys → Create দিয়ে একটা key বানানো
- [ ] `.env` আর Vercel/Cloudflare-এর Environment Variables-এ বসানো:
  `RESEND_API_KEY=re_...`
  `EMAIL_FROM="PitStop 1216 <orders@ডোমেইন.com>"`
  দোকানের নোটিফিকেশন অন্য ইমেইলে চাইলে `SHOP_EMAIL=...` (না দিলে pitstop1216r@gmail.com-এ যাবে)

## ২. Cloudflare-এ লাইভ করা
৬ ডিসেম্বর ২০২৬ থেকে নতুন সাইট pitstop1216.com-এ লাইভ। ক্লায়েন্টের রিপো `rnahossain/Pitstop_next`-এর `main`-এ push করলেই Cloudflare নিজে build করে সাইট আপডেট করে। ডাটাবেসে যোগাযোগ হয় Cloudflare Hyperdrive (`pitstop-db`) দিয়ে।
- [x] Worker-এর সাইজ (১.৮ MB, ফ্রি প্ল্যানের ৩ MB সীমার নিচে), `wrangler login`, Secret (`DATABASE_URL`, `USERS`), Hyperdrive, deploy
- [ ] Supabase থেকে টেস্টের পণ্যগুলো (১২টা পণ্য, ৯টা অপশন) মুছে ফেলা
- [ ] পরীক্ষা: admin লগইন, ছবি আপলোড (পণ্য আর প্রোফাইল পিকচার), একটা টেস্ট অর্ডার আর টেস্ট বুকিং
- [ ] কয়েকদিন সব ঠিক চললে মুছে ফেলা: ক্লায়েন্টের রিপোর `old-site` শাখা, R2-এর পুরনো ছবি, পুরনো D1 database (`wrangler.jsonc` থেকে D1-এর লাইন আর `db:copy-d1` স্ক্রিপ্টসহ), পুরনো `pitstop-api` Worker, Vercel প্রজেক্ট
- গোলমাল হলে: Cloudflare → `pitstop-1216` → Deployments থেকে আগের ভার্সনে Rollback, বা `npx wrangler rollback`

## ৩. নিরাপত্তা (ক্লায়েন্ট নিজে করবেন)
- [ ] Vercel প্রজেক্ট মুছে ফেলা (লাইভ হওয়ার পর)। টিমে এডমিন যোগ হয়ে যাওয়ায় নতুন কোডে `admin/admin123` দিয়ে আর লগইন হয় না
- [ ] তিনজন এডমিনের ৪ সংখ্যার পাসওয়ার্ড বদলে শক্ত পাসওয়ার্ড দেওয়া (প্রত্যেকে My profile → Change password থেকে)

বাদ দেওয়া হয়েছে (মালিকের সিদ্ধান্ত, ৬ ডিসেম্বর ২০২৬): কাস্টমার লগইন, আর ক্লায়েন্টের রিপো (`rnahossain/Pitstop_next`) থেকে কাজ আনা।
