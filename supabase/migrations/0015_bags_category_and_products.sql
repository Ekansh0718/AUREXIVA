-- Adds the Bags category and 19 products (5 footwear, 5 electronics, 9 bags).
-- Photos live in public/catalog/<slug>/ and are served by the site itself, so
-- DEPLOY THE SITE FIRST, then run this in the Supabase SQL editor.
--
-- A product goes live only when a customer could actually order it: it needs a
-- price, and footwear also needs sizes. Everything else is saved hidden
-- (is_active = false). To publish one later:
--
--   update public.products
--   set price = 1999, variants = '["UK 7", "UK 8"]', is_active = true
--   where slug = 'nike-promina-walking-shoes';
--
-- Safe to re-run: existing products are left exactly as they are.

begin;

insert into public.categories (name, slug, image_url)
values ('Bags', 'bags', '/catalog/zouk-office-tote-bag-mandala/3.webp')
on conflict (slug) do nothing;

-- This backpack was filed under Clothing before Bags existed.
update public.products
set category_id = (select id from public.categories where slug = 'bags')
where slug = 'urban-backpack';

insert into public.products
  (category_id, name, slug, description, price, variants, colors, images, is_active)
select c.id, v.name, v.slug, v.description, coalesce(v.price, 0), v.sizes::jsonb, v.colors, v.images,
       v.price is not null and (v.category <> 'footwear' or v.sizes <> '[]')
from (values
  ('footwear', 'Reebok Zig Dynamica Lite Running Shoes', 'reebok-zig-dynamica-lite-running-shoes',
   'Men''s running and gym shoes with a breathable textile upper, contrast side stripes and Reebok''s signature zig-zag sole. Lace-up fit with a heel pull tab for easy on and off.',
   2599, '["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]', array['Black'],
   array['/catalog/reebok-zig-dynamica-lite-running-shoes/1.webp', '/catalog/reebok-zig-dynamica-lite-running-shoes/2.webp', '/catalog/reebok-zig-dynamica-lite-running-shoes/3.webp', '/catalog/reebok-zig-dynamica-lite-running-shoes/4.webp', '/catalog/reebok-zig-dynamica-lite-running-shoes/5.webp']),
  ('footwear', 'Puma Dazzler Sneakers', 'puma-dazzler-sneakers',
   'Men''s lace-up sneakers in all-over black with a silver-outlined Puma formstrip. Low-profile shape with a cushioned sole and a patterned outsole for everyday grip.',
   1549, '["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]', array['Black-Silver'],
   array['/catalog/puma-dazzler-sneakers/1.webp', '/catalog/puma-dazzler-sneakers/2.webp', '/catalog/puma-dazzler-sneakers/3.webp', '/catalog/puma-dazzler-sneakers/4.webp', '/catalog/puma-dazzler-sneakers/5.webp']),
  ('footwear', 'Nike Promina Walking Shoes', 'nike-promina-walking-shoes',
   'Men''s walking shoes with a soft mesh upper, a padded collar and a thick cushioned midsole. The heel pull tab makes them easy to slip on.',
   3699, '["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]', array['Mineral Slate/Vast Grey-Black'],
   array['/catalog/nike-promina-walking-shoes/1.webp', '/catalog/nike-promina-walking-shoes/2.webp', '/catalog/nike-promina-walking-shoes/3.webp', '/catalog/nike-promina-walking-shoes/4.webp', '/catalog/nike-promina-walking-shoes/5.webp']),
  ('footwear', 'ASICS Gel-Sonoma 8', 'asics-gel-sonoma-8',
   'Trail-ready shoes with an AmpliFoam+ midsole, an OrthoLite sockliner and a deeply lugged outsole for grip on loose ground. Finished with a heel loop and mesh upper.',
   3999, '["UK 8"]', array['Light Dust/Aurora Green'],
   array['/catalog/asics-gel-sonoma-8/1.webp', '/catalog/asics-gel-sonoma-8/2.webp', '/catalog/asics-gel-sonoma-8/3.webp', '/catalog/asics-gel-sonoma-8/4.webp', '/catalog/asics-gel-sonoma-8/5.webp', '/catalog/asics-gel-sonoma-8/6.webp', '/catalog/asics-gel-sonoma-8/7.webp']),
  ('footwear', 'U.S. Polo Assn. Joan 2.0 Sneakers', 'us-polo-assn-joan-2-sneakers',
   'Men''s casual sneakers in white with beige overlays, tonal laces and embroidered U.S. Polo Assn. branding. A clean court-style shape that works with almost anything.',
   2772, '["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]', array['Beige'],
   array['/catalog/us-polo-assn-joan-2-sneakers/1.webp', '/catalog/us-polo-assn-joan-2-sneakers/2.webp', '/catalog/us-polo-assn-joan-2-sneakers/3.webp', '/catalog/us-polo-assn-joan-2-sneakers/4.webp', '/catalog/us-polo-assn-joan-2-sneakers/5.webp', '/catalog/us-polo-assn-joan-2-sneakers/6.webp', '/catalog/us-polo-assn-joan-2-sneakers/7.webp']),
  ('electronics', 'OnePlus Nord Buds 4 Pro', 'oneplus-nord-buds-4-pro',
   'True wireless in-ear earbuds with 12 mm titanium-coated drivers, up to 55 dB active noise cancellation and Bluetooth 6.0. Up to 54 hours of playback with the charging case. Model E518A.',
   4999, '[]', array['Raven Black'],
   array['/catalog/oneplus-nord-buds-4-pro/1.webp', '/catalog/oneplus-nord-buds-4-pro/2.webp', '/catalog/oneplus-nord-buds-4-pro/3.webp']),
  ('electronics', 'realme Buds Clip Open-Ear Earbuds', 'realme-buds-clip',
   'Open-ear wireless earbuds that clip on comfortably, with 11 mm dual-magnet drivers, 3D spatial audio and AI call noise cancellation. Up to 36 hours of playtime with the case, 45 ms low latency and an IP55 rating.',
   5999, '[]', array['Titanium Black'],
   array['/catalog/realme-buds-clip/1.webp', '/catalog/realme-buds-clip/2.webp']),
  ('electronics', 'OPPO Enco Air5 Pro Earbuds', 'oppo-enco-air5-pro',
   'True wireless in-ear earbuds with a 12 mm dynamic driver, 55 dB active noise cancellation and Hi-Res Audio with LHDC 5.0. Up to 54 hours of playtime with the case, low latency and fast charging.',
   4999, '[]', array['Matte Black'],
   array['/catalog/oppo-enco-air5-pro/1.webp', '/catalog/oppo-enco-air5-pro/2.webp']),
  ('electronics', 'Sony WH-CH530 Wireless Headphones', 'sony-wh-ch530-headphones',
   'Lightweight on-ear Bluetooth headphones with a built-in microphone, AI-powered clear calls and multipoint connection. Up to 55 hours of battery life with quick charging.',
   4999, '[]', array['Black'],
   array['/catalog/sony-wh-ch530-headphones/1.webp', '/catalog/sony-wh-ch530-headphones/2.webp', '/catalog/sony-wh-ch530-headphones/3.webp']),
  ('electronics', 'boAt Rockerz 512 ANC Headphones', 'boat-rockerz-512-anc',
   'Over-ear wireless headphones with hybrid active noise cancellation up to 40 dB, 40 mm drivers and ENx clear-call technology. Up to 80 hours of battery, 40 ms low latency, app support and foldable earcups.',
   4999, '[]', array['Cosmic Black'],
   array['/catalog/boat-rockerz-512-anc/1.webp', '/catalog/boat-rockerz-512-anc/2.webp', '/catalog/boat-rockerz-512-anc/3.webp']),
  ('bags', 'Tommy Hilfiger Joshua Laptop Backpack', 'tommy-hilfiger-joshua-laptop-backpack',
   'Unisex 21 L polyester backpack with a dedicated compartment for laptops up to 15 inches. Three compartments, padded adjustable straps, a water bottle holder and a USB cable pocket in a water-resistant build. 46 x 32 x 14 cm.',
   1699, '[]', array['Black'],
   array['/catalog/tommy-hilfiger-joshua-laptop-backpack/1.webp', '/catalog/tommy-hilfiger-joshua-laptop-backpack/2.webp', '/catalog/tommy-hilfiger-joshua-laptop-backpack/3.webp', '/catalog/tommy-hilfiger-joshua-laptop-backpack/4.webp', '/catalog/tommy-hilfiger-joshua-laptop-backpack/5.webp']),
  ('bags', 'AETHON The Ridge Backpack', 'aethon-ridge-backpack',
   'Flap-top nylon travel backpack with a separate compartment for laptops up to 15.6 inches. Buckle closure, multiple zip pockets, adjustable straps and a luggage sleeve at the back. 44 x 34 x 21 cm.',
   5899, '[]', array['Black'],
   array['/catalog/aethon-ridge-backpack/1.webp', '/catalog/aethon-ridge-backpack/2.webp', '/catalog/aethon-ridge-backpack/3.webp', '/catalog/aethon-ridge-backpack/4.webp', '/catalog/aethon-ridge-backpack/5.webp']),
  ('bags', 'INOVERA Faux Leather Handbag Combo', 'inovera-faux-leather-handbag-combo',
   'Slouchy faux leather handbag with a matching wristlet pouch. Carry it by the top handle or use the adjustable, detachable strap as a shoulder or crossbody bag. 37 x 34 x 16.5 cm.',
   1799, '[]', array['Brown'],
   array['/catalog/inovera-faux-leather-handbag-combo/1.webp', '/catalog/inovera-faux-leather-handbag-combo/2.webp', '/catalog/inovera-faux-leather-handbag-combo/3.webp', '/catalog/inovera-faux-leather-handbag-combo/4.webp']),
  ('bags', 'uppercase Omega 02 Pro Messenger Bag', 'uppercase-omega-02-pro-messenger-bag',
   '14 L messenger bag for laptops up to 15.6 inches, with three compartments, padded protection and a front zip pocket. Includes a detachable strap and a trolley sleeve for travel. 43 x 33.5 x 9.5 cm.',
   1599, '[]', array['Black'],
   array['/catalog/uppercase-omega-02-pro-messenger-bag/1.webp', '/catalog/uppercase-omega-02-pro-messenger-bag/2.webp', '/catalog/uppercase-omega-02-pro-messenger-bag/3.webp', '/catalog/uppercase-omega-02-pro-messenger-bag/4.webp']),
  ('bags', 'Arctic Hunter Premium Laptop Backpack', 'arctic-hunter-premium-laptop-backpack',
   'Heavy-duty 20 L backpack in water- and scratch-resistant 1680D polyester. Padded shockproof laptop compartment, smart organiser pockets and side bottle storage. 45 x 31 x 21 cm.',
   6399, '[]', array['Black'],
   array['/catalog/arctic-hunter-premium-laptop-backpack/1.webp', '/catalog/arctic-hunter-premium-laptop-backpack/2.webp', '/catalog/arctic-hunter-premium-laptop-backpack/3.webp']),
  ('bags', 'ZOUK Women''s Office Tote Bag', 'zouk-office-tote-bag-mandala',
   'Handcrafted vegan leather and jute tote with mandala print panels and double shoulder handles. Padded sleeve for laptops up to 15.6 inches, bottle holder and quick-access pockets. 39.5 x 24.5 x 12.6 cm, 12.2 L.',
   1599, '[]', array['Multicolor Mandala Print'],
   array['/catalog/zouk-office-tote-bag-mandala/1.webp', '/catalog/zouk-office-tote-bag-mandala/2.webp', '/catalog/zouk-office-tote-bag-mandala/3.webp', '/catalog/zouk-office-tote-bag-mandala/4.webp']),
  ('bags', 'Miraggio Bella Shoulder Bag', 'miraggio-bella-shoulder-bag',
   'Compact shoulder bag in cream with a brown centre panel and gold-tone chain detailing. Includes a detachable crossbody strap for two ways to carry. 27 x 14 x 5 cm.',
   2799, '[]', array['Brown'],
   array['/catalog/miraggio-bella-shoulder-bag/1.webp', '/catalog/miraggio-bella-shoulder-bag/2.webp', '/catalog/miraggio-bella-shoulder-bag/3.webp', '/catalog/miraggio-bella-shoulder-bag/4.webp', '/catalog/miraggio-bella-shoulder-bag/5.webp', '/catalog/miraggio-bella-shoulder-bag/6.webp']),
  ('bags', 'FUR JADEN Anti-Theft Number Lock Backpack', 'fur-jaden-anti-theft-number-lock-backpack',
   'Laptop backpack with a built-in number lock, a compartment for laptops up to 15.6 inches, a USB charging port and an organiser pocket. Padded straps and a breathable mesh back. 42 x 30 x 18 cm.',
   699, '[]', array['Blue'],
   array['/catalog/fur-jaden-anti-theft-number-lock-backpack/1.webp', '/catalog/fur-jaden-anti-theft-number-lock-backpack/2.webp', '/catalog/fur-jaden-anti-theft-number-lock-backpack/3.webp']),
  ('bags', 'Red Lemon Bange Panther Backpack', 'red-lemon-bange-panther-backpack',
   'Unisex 21 L anti-theft travel backpack in water-resistant polyester. Opens flat like a suitcase, with organised laptop and tablet sleeves and a USB charging port. Medium size.',
   5999, '[]', array['Grey'],
   array['/catalog/red-lemon-bange-panther-backpack/1.webp', '/catalog/red-lemon-bange-panther-backpack/2.webp', '/catalog/red-lemon-bange-panther-backpack/3.webp', '/catalog/red-lemon-bange-panther-backpack/4.webp'])
) as v (category, name, slug, description, price, sizes, colors, images)
join public.categories c on c.slug = v.category
on conflict (slug) do nothing;

commit;
