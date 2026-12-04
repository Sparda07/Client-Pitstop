-- Run ONCE after the new site is live. Turns old full image links into /img/... links.
UPDATE products SET img = REPLACE(img, 'https://pitstop-api.ranahossainfaruk.workers.dev', '')
WHERE img LIKE 'https://pitstop-api.ranahossainfaruk.workers.dev/img/%';
