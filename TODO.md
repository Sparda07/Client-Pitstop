# পরে করার কাজ

সব ফিচারের কাজ শেষ হলে এগুলো একসাথে করা হবে।

## ১. ইমেইল চালু করা (Resend)
কোড তৈরি আছে। এই সেটআপ না হওয়া পর্যন্ত আসল ইমেইল যাবে না, তবে সাইট ঠিকমতো চলবে।
- [ ] [resend.com](https://resend.com)-এ একাউন্ট খোলা (সম্ভব হলে ক্লায়েন্টের ইমেইল দিয়ে)
- [ ] Domains → Add Domain-এ নিজের ডোমেইন দেওয়া, তারপর Resend যে DNS রেকর্ডগুলো দেখায় সেগুলো ডোমেইনের DNS-এ বসানো
- [ ] API Keys → Create দিয়ে একটা key বানানো
- [ ] `.env` আর Vercel/Cloudflare-এর Environment Variables-এ বসানো:
  `RESEND_API_KEY=re_...`
  `EMAIL_FROM="PitStop 1216 <orders@ডোমেইন.com>"`
  দোকানের নোটিফিকেশন অন্য ইমেইলে চাইলে `SHOP_EMAIL=...` (না দিলে pitstop1216r@gmail.com-এ যাবে)

## ২. কাস্টমার লগইন
- [ ] মোবাইল নম্বর আর পাসওয়ার্ড দিয়ে লগইন, "My orders" পেজ, checkout-এ তথ্য আগে থেকে পূরণ হয়ে থাকা, admin থেকে পাসওয়ার্ড রিসেট

## ৩. ক্লায়েন্টের রিপো থেকে কাজ আনা
- [ ] `rnahossain/Pitstop_next` রিপোতে ক্লায়েন্ট যে নতুন কাজ করেছে সেগুলো এই প্রজেক্টে আনা

## ৪. Cloudflare-এ লাইভ করা (পুরনো সাইট পুরোপুরি বাদ)
ক্লায়েন্টের সিদ্ধান্ত: পুরনো সাইট আর তার ডাটা লাগবে না। নতুন সাইট ক্লায়েন্টের Cloudflare-এর একই ডোমেইনে বসবে, আর সব পণ্য ও ছবি admin থেকে নতুন করে আপলোড হবে। ডাটা থাকবে Supabase-এ আর ছবি Cloudflare R2-তে। Vercel শুধু টেস্টের জন্য ছিল।
- [ ] Worker bundle-এর সাইজ মাপা (`npx opennextjs-cloudflare build`)। ফ্রি প্ল্যানে সীমা 3 MB, $5 প্ল্যানে 10 MB (PDF ইনভয়েসের লাইব্রেরি যোগ হয়েছে)
- [ ] ক্লায়েন্টের Cloudflare একাউন্টে `npx wrangler login`
- [ ] লাইভ Worker-এর নাম দেখা। `wrangler.jsonc`-এর `name` (`pitstop-1216`) মিলতে হবে, নইলে ডোমেইন নতুন Worker-এ সরাতে হবে
- [ ] Secret বসানো: `npx wrangler secret put DATABASE_URL`, `USERS` (শক্ত পাসওয়ার্ড), পরে `RESEND_API_KEY` / `EMAIL_FROM`
- [ ] Supabase থেকে টেস্টের পণ্যগুলো (১২টা পণ্য, ৯টা অপশন) মুছে ফেলা
- [ ] `npm run deploy`, তারপর পরীক্ষা: হোম পেজ, admin লগইন, ছবি আপলোড, একটা টেস্ট অর্ডার আর টেস্ট বুকিং
- [ ] গোলমাল হলে `npx wrangler rollback` দিয়ে আগের সাইটে ফেরা
- [ ] সব ঠিক থাকলে: R2-এর পুরনো ছবি আর পুরনো D1 database মুছে ফেলা, `wrangler.jsonc` থেকে D1-এর লাইন আর `db:copy-d1` স্ক্রিপ্ট সরানো, পুরনো `pitstop-api` Worker আর Vercel প্রজেক্ট মুছে ফেলা
- [ ] (ঐচ্ছিক) Cloudflare-এ GitHub কানেক্ট করা, যাতে push করলেই সাইট আপডেট হয়

## ৫. নিরাপত্তা
- [ ] Vercel-এর `USERS` বদলানো (এখনো `admin/admin123` দিয়ে লগইন করা যায়), অথবা Vercel প্রজেক্ট মুছে ফেলা
