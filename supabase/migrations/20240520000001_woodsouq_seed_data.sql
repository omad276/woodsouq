-- WoodSouq Trading Company & Official Listings Seed Data
-- Migration: 20240520000001_woodsouq_seed_data.sql
--
-- This migration creates:
-- 1. WoodSouq Trading official company profile
-- 2. 29 official timber listings
--
-- IMPORTANT: Before running this migration, create a user in Supabase Auth:
-- Email: admin@woodsouq.org
-- Password: (set a secure password)
-- Then update the WOODSOUQ_USER_ID below with the created user's UUID
--
-- Alternatively, you can run this after creating the user via the app's signup flow.

-- ============================================
-- CONFIGURATION
-- ============================================
-- Replace this UUID with the actual user ID after creating the auth user
-- You can find it in Supabase Dashboard > Authentication > Users

DO $$
DECLARE
  woodsouq_user_id UUID;
  woodsouq_supplier_id UUID;
BEGIN
  -- Check if WoodSouq profile already exists (by email)
  SELECT id INTO woodsouq_user_id
  FROM profiles
  WHERE email = 'admin@woodsouq.org'
  LIMIT 1;

  -- If no user exists, we'll create a placeholder that can be linked later
  -- For now, skip if user doesn't exist
  IF woodsouq_user_id IS NULL THEN
    RAISE NOTICE 'WoodSouq user not found. Please create a user with email admin@woodsouq.org first.';
    RAISE NOTICE 'You can create the user via Supabase Dashboard > Authentication > Users > Add User';
    RAISE NOTICE 'After creating the user, run this migration again.';
    RETURN;
  END IF;

  -- Update profile to be verified seller
  UPDATE profiles
  SET
    name = 'WoodSouq Trading',
    role = 'seller',
    is_verified = true
  WHERE id = woodsouq_user_id;

  RAISE NOTICE 'Updated profile for WoodSouq Trading: %', woodsouq_user_id;

  -- ============================================
  -- CREATE SUPPLIER PROFILE
  -- ============================================
  INSERT INTO suppliers (
    id,
    user_id,
    company_name,
    logo_url,
    description,
    country,
    certifications,
    website
  ) VALUES (
    uuid_generate_v4(),
    woodsouq_user_id,
    'WoodSouq Trading',
    '/images/woodsouq-logo.png',
    'WoodSouq Trading is the official marketplace operator and verified supplier of premium African timber and wood products. We specialize in sourcing high-quality hardwoods and softwoods directly from sustainable forests across Africa, ensuring quality, fair trade practices, and reliable delivery worldwide.',
    'United Arab Emirates',
    '["FSC Certified", "PEFC Certified", "ISO 9001", "Fair Trade"]'::jsonb,
    'https://www.woodsouq.org'
  )
  ON CONFLICT (user_id) DO UPDATE SET
    company_name = EXCLUDED.company_name,
    description = EXCLUDED.description,
    certifications = EXCLUDED.certifications,
    website = EXCLUDED.website
  RETURNING id INTO woodsouq_supplier_id;

  RAISE NOTICE 'Created/updated supplier profile: %', woodsouq_supplier_id;

  -- ============================================
  -- CREATE 29 OFFICIAL LISTINGS
  -- ============================================

  -- Delete existing WoodSouq listings to avoid duplicates
  DELETE FROM listings WHERE seller_id = woodsouq_user_id;

  -- Premium Grade Listings
  INSERT INTO listings (seller_id, listing_type, title, description, wood_type, category, price, currency, quantity, unit, country_origin, grade, status, images, view_count) VALUES

  -- 1. Ebony - Premium - $8,000/m³
  (woodsouq_user_id, 'timber', 'Premium African Ebony - Diospyros',
   'Exceptionally rare and valuable African Ebony (Diospyros crassiflora). Deep black heartwood with exceptional density and fine grain. Perfect for luxury furniture, musical instruments, and high-end decorative pieces. FSC certified sustainable harvest.',
   'Other', 'Hardwood', 8000.00, 'USD', 50.00, 'm³', 'Central Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"]'::jsonb, 245),

  -- 2. Iroko - Premium - $1,200/m³
  (woodsouq_user_id, 'timber', 'Premium Iroko Timber - Milicia excelsa',
   'High-quality West African Iroko, known as "African Teak". Golden-brown color with excellent durability and weather resistance. Ideal for outdoor furniture, boat building, and flooring. Naturally resistant to decay and insects.',
   'Other', 'Hardwood', 1200.00, 'USD', 200.00, 'm³', 'West Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1541123603104-512919d6a96c?w=800"]'::jsonb, 189),

  -- 3. Sapele - Premium - $1,000/m³
  (woodsouq_user_id, 'timber', 'Premium Sapele Mahogany - Entandrophragma',
   'Beautiful West African Sapele with rich reddish-brown color and distinctive ribbon-stripe figure. Excellent workability and finish. Popular choice for fine furniture, cabinetry, veneers, and musical instruments.',
   'Mahogany', 'Hardwood', 1000.00, 'USD', 300.00, 'm³', 'West Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1566312922674-5eb0e7bb7173?w=800"]'::jsonb, 312),

  -- 4. Afromosia - Premium - $1,100/m³
  (woodsouq_user_id, 'timber', 'Premium Afromosia - Pericopsis elata',
   'Rare West African Afromosia, often called "African Teak". Beautiful golden-brown to dark brown color. Extremely durable with excellent stability. Perfect for high-end furniture, flooring, and boat building.',
   'Teak', 'Hardwood', 1100.00, 'USD', 150.00, 'm³', 'West Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800"]'::jsonb, 167),

  -- 5. African Cedar (Red Cedar) - Premium - $900/m³
  (woodsouq_user_id, 'timber', 'Premium African Red Cedar - Juniperus procera',
   'Aromatic East African Cedar with beautiful reddish-brown heartwood. Natural insect repellent properties. Excellent for closets, chests, outdoor furniture, and decorative paneling. Easy to work with hand and machine tools.',
   'Cedar', 'Softwood', 900.00, 'USD', 250.00, 'm³', 'East Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1610395219791-21b0353e43cb?w=800"]'::jsonb, 198),

  -- 6. Denya - Premium - $1,000/m³
  (woodsouq_user_id, 'timber', 'Premium Denya Hardwood - Cylicodiscus gabunensis',
   'Dense and durable West African Denya. Dark reddish-brown with excellent strength properties. Highly resistant to decay and marine borers. Ideal for heavy construction, marine applications, and flooring.',
   'Other', 'Hardwood', 1000.00, 'USD', 180.00, 'm³', 'West Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1558618047-f4b511e49a27?w=800"]'::jsonb, 134),

  -- 7. Mansonia - Premium - $1,000/m³
  (woodsouq_user_id, 'timber', 'Premium Mansonia - Mansonia altissima',
   'Elegant West African Mansonia with grayish-brown to dark brown color. Fine texture and excellent workability. Popular for furniture, paneling, and decorative veneers. Good dimensional stability.',
   'Walnut', 'Hardwood', 1000.00, 'USD', 120.00, 'm³', 'West Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?w=800"]'::jsonb, 145),

  -- 8. Emire - Premium - $1,000/m³
  (woodsouq_user_id, 'timber', 'Premium Emire Hardwood - Terminalia ivorensis',
   'Central African Emire (Idigbo) with pale yellow to light brown color. Lightweight yet durable with good workability. Excellent for furniture, joinery, plywood cores, and general construction.',
   'Other', 'Hardwood', 1000.00, 'USD', 200.00, 'm³', 'Central Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"]'::jsonb, 112),

  -- General Grade Listings
  -- 9. Wawa - General - $600/m³
  (woodsouq_user_id, 'timber', 'Wawa Lumber - Triplochiton scleroxylon',
   'West African Wawa (Obeche/Ayous) - lightweight softwood with creamy white to pale yellow color. Easy to work, excellent for plywood, blockboard, furniture components, and carving. Good availability.',
   'Other', 'Softwood', 600.00, 'USD', 500.00, 'm³', 'West Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1541123603104-512919d6a96c?w=800"]'::jsonb, 287),

  -- 10. Zaan - General - $600/m³
  (woodsouq_user_id, 'timber', 'Zaan Hardwood - Tetrapleura tetraptera',
   'West African Zaan with medium brown color and good durability. Versatile timber suitable for construction, furniture, and general carpentry. Good strength-to-weight ratio.',
   'Other', 'Hardwood', 600.00, 'USD', 350.00, 'm³', 'West Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1566312922674-5eb0e7bb7173?w=800"]'::jsonb, 156),

  -- 11. Ofram - General - $600/m³
  (woodsouq_user_id, 'timber', 'Ofram Timber - Terminalia superba',
   'West African Ofram (Limba) with pale yellowish-brown color. Lightweight with good workability. Popular for furniture, interior joinery, plywood, and veneer production.',
   'Other', 'Hardwood', 600.00, 'USD', 400.00, 'm³', 'West Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800"]'::jsonb, 178),

  -- 12. Ceiba - General - $450/m³
  (woodsouq_user_id, 'timber', 'Ceiba Softwood - Ceiba pentandra',
   'West African Ceiba (Kapok tree timber) - very lightweight with pale color. Excellent for plywood cores, packaging, and light construction. Easy to process and economical.',
   'Other', 'Softwood', 450.00, 'USD', 600.00, 'm³', 'West Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1610395219791-21b0353e43cb?w=800"]'::jsonb, 234),

  -- 13. Kapok Tree - General - $800/m³
  (woodsouq_user_id, 'timber', 'Kapok Tree Timber - Bombax buonopozense',
   'West African Kapok with reddish-brown heartwood. Medium density with good workability. Suitable for furniture, general carpentry, and decorative applications.',
   'Other', 'Hardwood', 800.00, 'USD', 280.00, 'm³', 'West Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1558618047-f4b511e49a27?w=800"]'::jsonb, 145),

  -- 14. Rubber Tree - General - $700/m³
  (woodsouq_user_id, 'timber', 'Rubberwood - Hevea brasiliensis',
   'Sustainable plantation-grown Rubberwood from West Africa. Light blonde color with good durability. Eco-friendly choice for furniture, flooring, and kitchen items. FSC certified.',
   'Other', 'Hardwood', 700.00, 'USD', 450.00, 'm³', 'West Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?w=800"]'::jsonb, 267),

  -- 15. Albizia - General - $700/m³
  (woodsouq_user_id, 'timber', 'Albizia Hardwood - Albizia gummifera',
   'East African Albizia with attractive grain patterns. Medium density, good workability. Suitable for furniture, cabinetry, and decorative woodwork. Fast-growing sustainable species.',
   'Other', 'Hardwood', 700.00, 'USD', 320.00, 'm³', 'East Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"]'::jsonb, 189),

  -- 16. Spruce (Shouh) - General - $400/m³
  (woodsouq_user_id, 'timber', 'North African Spruce - Picea species',
   'Quality softwood from North Africa. Light color with straight grain. Excellent for construction, framing, and general carpentry. Good availability at competitive prices.',
   'Spruce', 'Softwood', 400.00, 'USD', 800.00, 'm³', 'North Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1541123603104-512919d6a96c?w=800"]'::jsonb, 345),

  -- 17. Guare - General - $700/m³
  (woodsouq_user_id, 'timber', 'Guare Hardwood - Guarea cedrata',
   'West African Guare (Scented Guarea) with pinkish-brown color and cedar-like scent. Good durability and workability. Used for furniture, joinery, and plywood manufacture.',
   'Cedar', 'Hardwood', 700.00, 'USD', 250.00, 'm³', 'West Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1566312922674-5eb0e7bb7173?w=800"]'::jsonb, 134),

  -- 18. African Birch - General - $600/m³
  (woodsouq_user_id, 'timber', 'African Birch - Anogeissus leiocarpus',
   'Central African Birch with pale to light brown color. Fine texture with good bending properties. Suitable for furniture, tool handles, and turnery work.',
   'Birch', 'Hardwood', 600.00, 'USD', 280.00, 'm³', 'Central Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800"]'::jsonb, 156),

  -- 19. Musizi - General - $600/m³
  (woodsouq_user_id, 'timber', 'Musizi Timber - Maesopsis eminii',
   'Fast-growing East African Musizi. Yellowish-brown with good workability. Sustainable choice for furniture, construction, and plywood. Plantation grown.',
   'Other', 'Hardwood', 600.00, 'USD', 400.00, 'm³', 'East Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1610395219791-21b0353e43cb?w=800"]'::jsonb, 178),

  -- 20. African Maple - General - $900/m³
  (woodsouq_user_id, 'timber', 'African Maple - Triplochiton',
   'Central African Maple alternative with light color and fine grain. Good stability and workability. Excellent for furniture, musical instruments, and decorative veneers.',
   'Maple', 'Hardwood', 900.00, 'USD', 200.00, 'm³', 'Central Africa', 'Standard', 'active',
   '["https://images.unsplash.com/photo-1558618047-f4b511e49a27?w=800"]'::jsonb, 198),

  -- Common Grade Listings
  -- 21. Dossue - Common - $1,200/m³
  (woodsouq_user_id, 'timber', 'Dossue Hardwood - Afzelia africana',
   'West African Dossue (Afzelia) with reddish-brown color. Extremely durable and stable. Excellent for heavy-duty flooring, exterior joinery, and marine applications.',
   'Other', 'Hardwood', 1200.00, 'USD', 150.00, 'm³', 'West Africa', 'Utility', 'active',
   '["https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?w=800"]'::jsonb, 212),

  -- 22. Tali (Petrodum) - Common - $1,200/m³
  (woodsouq_user_id, 'timber', 'Tali Hardwood - Erythrophleum suaveolens',
   'Dense West African Tali (Missanda) with reddish-brown color. Extremely hard and durable. Ideal for heavy construction, railway sleepers, and industrial flooring.',
   'Other', 'Hardwood', 1200.00, 'USD', 180.00, 'm³', 'West Africa', 'Utility', 'active',
   '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"]'::jsonb, 167),

  -- 23. Cenya - Common - $700/m³
  (woodsouq_user_id, 'timber', 'Cenya Timber - Pterocarpus angolensis',
   'East African Cenya with golden to reddish-brown color. Good durability with attractive figure. Suitable for furniture, flooring, and decorative applications.',
   'Other', 'Hardwood', 700.00, 'USD', 220.00, 'm³', 'East Africa', 'Utility', 'active',
   '["https://images.unsplash.com/photo-1541123603104-512919d6a96c?w=800"]'::jsonb, 145),

  -- 24. Acacia - Common - $900/m³
  (woodsouq_user_id, 'timber', 'African Acacia - Acacia species',
   'East African Acacia with rich golden-brown color. Hard and durable with beautiful grain. Perfect for furniture, flooring, and decorative items. Sustainable plantation source.',
   'Other', 'Hardwood', 900.00, 'USD', 350.00, 'm³', 'East Africa', 'Utility', 'active',
   '["https://images.unsplash.com/photo-1566312922674-5eb0e7bb7173?w=800"]'::jsonb, 289),

  -- 25. Eucalyptus - Common - $800/m³
  (woodsouq_user_id, 'timber', 'African Eucalyptus - Eucalyptus grandis',
   'Fast-growing East African Eucalyptus. Reddish-brown with interlocked grain. Good strength and durability. Used for construction, poles, furniture, and pulpwood.',
   'Other', 'Hardwood', 800.00, 'USD', 500.00, 'm³', 'East Africa', 'Utility', 'active',
   '["https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800"]'::jsonb, 234),

  -- POA (Price on Application) Listings - Using 0 as price indicator
  -- 26. Teak - Premium - POA
  (woodsouq_user_id, 'timber', 'Premium African Teak - Tectona grandis',
   'Plantation-grown African Teak of exceptional quality. Golden-brown color with natural oils for weather resistance. The gold standard for outdoor furniture, boat building, and luxury applications. Contact us for current pricing.',
   'Teak', 'Hardwood', 0.00, 'USD', 100.00, 'm³', 'East Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1610395219791-21b0353e43cb?w=800"]'::jsonb, 456),

  -- 27. Mahogany - Premium - POA
  (woodsouq_user_id, 'timber', 'African Mahogany - Khaya species',
   'Premium West African Mahogany with rich reddish-brown color. Classic choice for fine furniture, cabinetry, and musical instruments. Excellent workability and finish. Contact us for pricing on current stock.',
   'Mahogany', 'Hardwood', 0.00, 'USD', 120.00, 'm³', 'West Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1558618047-f4b511e49a27?w=800"]'::jsonb, 389),

  -- 28. Rosewood - Common - POA
  (woodsouq_user_id, 'timber', 'East African Rosewood - Dalbergia melanoxylon',
   'Rare and valuable East African Rosewood (African Blackwood). Deep purple-black color with exceptional density. Prized for musical instruments, fine furniture, and luxury items. CITES compliant. Contact for availability.',
   'Other', 'Hardwood', 0.00, 'USD', 30.00, 'm³', 'East Africa', 'Premium', 'active',
   '["https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?w=800"]'::jsonb, 312),

  -- 29. Baobab - Common - POA
  (woodsouq_user_id, 'timber', 'Baobab Wood - Adansonia digitata',
   'Unique East African Baobab wood. Soft, fibrous texture with pale color. Used for specialty items, carvings, and cultural artifacts. Limited availability - contact us for current stock and pricing.',
   'Other', 'Softwood', 0.00, 'USD', 20.00, 'm³', 'East Africa', 'Utility', 'active',
   '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"]'::jsonb, 178);

  RAISE NOTICE 'Successfully created 29 listings for WoodSouq Trading';

END $$;

-- ============================================
-- HELPER: Create the admin user instruction
-- ============================================
-- After migration, if you see "WoodSouq user not found" message:
--
-- 1. Go to Supabase Dashboard > Authentication > Users
-- 2. Click "Add User" > "Create New User"
-- 3. Enter:
--    - Email: admin@woodsouq.org
--    - Password: (your secure password)
--    - Auto Confirm User: Yes
-- 4. Run this migration again: supabase db push
--
-- The migration will then create the supplier profile and listings.
