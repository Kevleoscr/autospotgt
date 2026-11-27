import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_vehicles_status" AS ENUM('disponible', 'nuevo_ingreso', 'reservado', 'vendido');
  CREATE TYPE "public"."enum_vehicles_currency" AS ENUM('USD', 'GTQ');
  CREATE TYPE "public"."enum_vehicles_transmission" AS ENUM('automatica', 'mecanica', 'tiptronic', 'cvt', 'doble_embrague');
  CREATE TYPE "public"."enum_vehicles_fuel_type" AS ENUM('gasolina', 'diesel', 'hibrido', 'electrico');
  CREATE TYPE "public"."enum_vehicles_drivetrain" AS ENUM('awd', '4x4', '4x2', 'fwd', 'rwd');
  CREATE TYPE "public"."enum_vehicles_origin" AS ENUM('agencia', 'rodado');
  CREATE TYPE "public"."enum_leads_lead_type" AS ENUM('consulta_vehiculo', 'financiamiento', 'seguro', 'vender_vehiculo', 'taller', 'repuestos', 'contacto');
  CREATE TYPE "public"."enum_leads_status" AS ENUM('nuevo', 'contactado', 'en_proceso', 'cerrado', 'descartado');
  CREATE TYPE "public"."enum_leads_expected_currency" AS ENUM('USD', 'GTQ');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'inventory', 'sales');
  CREATE TYPE "public"."enum_site_settings_default_display_currency" AS ENUM('original', 'USD', 'GTQ');
  CREATE TYPE "public"."enum_home_page_value_props_icon" AS ENUM('shield', 'award', 'percent', 'landmark', 'file-check', 'zap');
  CREATE TABLE "vehicles_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"caption" varchar
  );
  
  CREATE TABLE "vehicles_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "vehicles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"status" "enum_vehicles_status" DEFAULT 'disponible' NOT NULL,
  	"featured" boolean DEFAULT false,
  	"spot_certified" boolean DEFAULT true,
  	"brand_id" integer NOT NULL,
  	"category_id" integer NOT NULL,
  	"price_amount" numeric NOT NULL,
  	"currency" "enum_vehicles_currency" DEFAULT 'USD' NOT NULL,
  	"price_note" varchar,
  	"accepts_trade_in" boolean DEFAULT true,
  	"financing_available" boolean DEFAULT true,
  	"year" numeric NOT NULL,
  	"mileage_km" numeric NOT NULL,
  	"transmission" "enum_vehicles_transmission" DEFAULT 'automatica' NOT NULL,
  	"fuel_type" "enum_vehicles_fuel_type" DEFAULT 'gasolina' NOT NULL,
  	"drivetrain" "enum_vehicles_drivetrain" DEFAULT 'awd',
  	"origin" "enum_vehicles_origin" DEFAULT 'agencia',
  	"stock_code" varchar,
  	"engine" varchar,
  	"horsepower" varchar,
  	"wheels" varchar,
  	"exterior_color" varchar,
  	"interior_color" varchar,
  	"is_armored" boolean DEFAULT false,
  	"armor_level" varchar,
  	"primary_image_id" integer NOT NULL,
  	"description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "brands" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"logo_id" integer,
  	"featured_in_carousel" boolean DEFAULT true,
  	"sort_order" numeric DEFAULT 10,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "vehicle_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"sort_order" numeric DEFAULT 10,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "leads_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "leads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"lead_type" "enum_leads_lead_type" NOT NULL,
  	"status" "enum_leads_status" DEFAULT 'nuevo' NOT NULL,
  	"full_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"vehicle_id" integer,
  	"message" varchar,
  	"vehicle_brand" varchar,
  	"vehicle_model" varchar,
  	"vehicle_year" numeric,
  	"vehicle_mileage" numeric,
  	"vehicle_plate" varchar,
  	"vehicle_transmission" varchar,
  	"vehicle_origin" varchar,
  	"expected_price" numeric,
  	"expected_currency" "enum_leads_expected_currency",
  	"applicant_type" varchar,
  	"preferred_partner" varchar,
  	"desired_down_payment" numeric,
  	"desired_term_months" numeric,
  	"source_path" varchar,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "financing_partners_individual_requirements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item" varchar NOT NULL
  );
  
  CREATE TABLE "financing_partners_business_requirements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item" varchar NOT NULL
  );
  
  CREATE TABLE "financing_partners_additional_requirements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item" varchar NOT NULL
  );
  
  CREATE TABLE "financing_partners_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item" varchar NOT NULL
  );
  
  CREATE TABLE "financing_partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"subtitle" varchar,
  	"badge_text" varchar,
  	"default_annual_rate" numeric DEFAULT 11.5,
  	"max_term_years" numeric DEFAULT 6,
  	"sort_order" numeric DEFAULT 10,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "insurance_partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"sort_order" numeric DEFAULT 10,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'sales' NOT NULL,
  	"phone" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"vehicles_id" integer,
  	"brands_id" integer,
  	"vehicle_categories_id" integer,
  	"leads_id" integer,
  	"financing_partners_id" integer,
  	"insurance_partners_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_name" varchar DEFAULT 'Auto Spot GT' NOT NULL,
  	"brand_subtitle" varchar DEFAULT '502',
  	"tagline" varchar DEFAULT 'Más de 50 años ofreciendo vehículos certificados y servicios de alta calidad.',
  	"announcement_text" varchar DEFAULT '¡Inspección y avalúo gratis al vender tu vehículo con nosotros!',
  	"announcement_link" varchar DEFAULT '/vender-vehiculo',
  	"accent_color" varchar DEFAULT '#FFCC00',
  	"usd_to_gtq_rate" numeric DEFAULT 7.75 NOT NULL,
  	"default_display_currency" "enum_site_settings_default_display_currency" DEFAULT 'original' NOT NULL,
  	"default_interest_rate" numeric DEFAULT 11.5 NOT NULL,
  	"default_down_payment_percent" numeric DEFAULT 20 NOT NULL,
  	"phone_main" varchar DEFAULT '(+502) 2270-0029',
  	"phone_parts" varchar DEFAULT '(+502) 5528-5850',
  	"whatsapp_number" varchar DEFAULT '50237690020',
  	"email" varchar DEFAULT 'info@autospotgt.com',
  	"address" varchar DEFAULT '15 av. 5-51 zona 13, Ciudad de Guatemala',
  	"hours_weekdays" varchar DEFAULT 'Lunes a Viernes: 8:00am - 6:00pm',
  	"hours_saturday" varchar DEFAULT 'Sábados: 8:00am - 4:00pm',
  	"facebook_url" varchar DEFAULT 'https://www.facebook.com/profile.php?id=100086472571463',
  	"instagram_url" varchar DEFAULT 'https://www.instagram.com/autospot.gt/',
  	"google_maps_query_showroom" varchar DEFAULT '15 Avenida 5-51 Zona 13, Ciudad de Guatemala',
  	"google_maps_query_workshop" varchar DEFAULT 'Talleres Rodas, Ciudad de Guatemala',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_page_value_props" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"icon" "enum_home_page_value_props_icon" DEFAULT 'shield'
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_years_badge" varchar DEFAULT 'MÁS DE 50 AÑOS DE TRAYECTORIA',
  	"hero_headline" varchar DEFAULT 'Vehículos certificados con respaldo, financiamiento y garantía real.',
  	"hero_subheadline" varchar DEFAULT 'Explora nuestro inventario seleccionado en Ciudad de Guatemala. Compra segura, avalúo sin costo y asesoría personalizada en USD o Quetzales.',
  	"hero_image_id" integer,
  	"about_title" varchar DEFAULT 'Más de cinco décadas conectando a Guatemala con vehículos excepcionales',
  	"about_text" varchar DEFAULT 'Auto Spot es una empresa familiar guatemalteca con más de 50 años de trayectoria en la importación, certificación y comercialización de vehículos de alta calidad. Cada unidad pasa por una inspección rigurosa en Talleres Rodas y cuenta con acompañamiento integral en financiamiento, seguros y traspaso.',
  	"sell_banner_title" varchar DEFAULT '¿Quieres vender tu vehículo sin complicaciones?',
  	"sell_banner_subtitle" varchar DEFAULT 'Vende seguro, fácil, rápido y al contado — con inspección y avalúo gratis.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "services_content_workshop_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "services_content_parts_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "services_content_services_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"badge" varchar,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"cta_label" varchar NOT NULL,
  	"cta_href" varchar NOT NULL
  );
  
  CREATE TABLE "services_content" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"mission" varchar DEFAULT 'Brindar servicios de mecánica, enderezado, pintura y estética automotriz con estándares de agencia, diagnósticos transparentes y cumplimiento estricto en tiempos de entrega.',
  	"vision" varchar DEFAULT 'Consolidarnos como el centro integral de mantenimiento y detallado automotriz más confiable de Guatemala para vehículos de gama media, alta y blindados.',
  	"workshop_address" varchar DEFAULT '15 av. 5-51 zona 13, Ciudad de Guatemala',
  	"workshop_phone" varchar DEFAULT '(+502) 2270-0029',
  	"parts_headline" varchar DEFAULT 'Repuestos originales, OEM e importación directa desde EE. UU. y Europa',
  	"parts_description" varchar DEFAULT 'A través de nuestra división especializada InParts, gestionamos repuestos locales e importados para vehículos americanos, europeos y asiáticos, incluyendo opciones OEM y alternativas certificadas 3A.',
  	"parts_phone" varchar DEFAULT '(+502) 5528-5850',
  	"parts_email" varchar DEFAULT 'info@autospotgt.com',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "vehicles_gallery" ADD CONSTRAINT "vehicles_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "vehicles_gallery" ADD CONSTRAINT "vehicles_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "vehicles_highlights" ADD CONSTRAINT "vehicles_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_category_id_vehicle_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."vehicle_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_primary_image_id_media_id_fk" FOREIGN KEY ("primary_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brands" ADD CONSTRAINT "brands_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leads_photos" ADD CONSTRAINT "leads_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leads_photos" ADD CONSTRAINT "leads_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leads" ADD CONSTRAINT "leads_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "financing_partners_individual_requirements" ADD CONSTRAINT "financing_partners_individual_requirements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."financing_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "financing_partners_business_requirements" ADD CONSTRAINT "financing_partners_business_requirements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."financing_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "financing_partners_additional_requirements" ADD CONSTRAINT "financing_partners_additional_requirements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."financing_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "financing_partners_benefits" ADD CONSTRAINT "financing_partners_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."financing_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_vehicles_fk" FOREIGN KEY ("vehicles_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_brands_fk" FOREIGN KEY ("brands_id") REFERENCES "public"."brands"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_vehicle_categories_fk" FOREIGN KEY ("vehicle_categories_id") REFERENCES "public"."vehicle_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leads_fk" FOREIGN KEY ("leads_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_financing_partners_fk" FOREIGN KEY ("financing_partners_id") REFERENCES "public"."financing_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_insurance_partners_fk" FOREIGN KEY ("insurance_partners_id") REFERENCES "public"."insurance_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_value_props" ADD CONSTRAINT "home_page_value_props_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "services_content_workshop_services" ADD CONSTRAINT "services_content_workshop_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_content_parts_highlights" ADD CONSTRAINT "services_content_parts_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_content_services_list" ADD CONSTRAINT "services_content_services_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_content"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "vehicles_gallery_order_idx" ON "vehicles_gallery" USING btree ("_order");
  CREATE INDEX "vehicles_gallery_parent_id_idx" ON "vehicles_gallery" USING btree ("_parent_id");
  CREATE INDEX "vehicles_gallery_image_idx" ON "vehicles_gallery" USING btree ("image_id");
  CREATE INDEX "vehicles_highlights_order_idx" ON "vehicles_highlights" USING btree ("_order");
  CREATE INDEX "vehicles_highlights_parent_id_idx" ON "vehicles_highlights" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "vehicles_slug_idx" ON "vehicles" USING btree ("slug");
  CREATE INDEX "vehicles_status_idx" ON "vehicles" USING btree ("status");
  CREATE INDEX "vehicles_brand_idx" ON "vehicles" USING btree ("brand_id");
  CREATE INDEX "vehicles_category_idx" ON "vehicles" USING btree ("category_id");
  CREATE INDEX "vehicles_price_amount_idx" ON "vehicles" USING btree ("price_amount");
  CREATE INDEX "vehicles_year_idx" ON "vehicles" USING btree ("year");
  CREATE INDEX "vehicles_mileage_km_idx" ON "vehicles" USING btree ("mileage_km");
  CREATE INDEX "vehicles_primary_image_idx" ON "vehicles" USING btree ("primary_image_id");
  CREATE INDEX "vehicles_updated_at_idx" ON "vehicles" USING btree ("updated_at");
  CREATE INDEX "vehicles_created_at_idx" ON "vehicles" USING btree ("created_at");
  CREATE UNIQUE INDEX "brands_name_idx" ON "brands" USING btree ("name");
  CREATE UNIQUE INDEX "brands_slug_idx" ON "brands" USING btree ("slug");
  CREATE INDEX "brands_logo_idx" ON "brands" USING btree ("logo_id");
  CREATE INDEX "brands_updated_at_idx" ON "brands" USING btree ("updated_at");
  CREATE INDEX "brands_created_at_idx" ON "brands" USING btree ("created_at");
  CREATE UNIQUE INDEX "vehicle_categories_name_idx" ON "vehicle_categories" USING btree ("name");
  CREATE UNIQUE INDEX "vehicle_categories_slug_idx" ON "vehicle_categories" USING btree ("slug");
  CREATE INDEX "vehicle_categories_updated_at_idx" ON "vehicle_categories" USING btree ("updated_at");
  CREATE INDEX "vehicle_categories_created_at_idx" ON "vehicle_categories" USING btree ("created_at");
  CREATE INDEX "leads_photos_order_idx" ON "leads_photos" USING btree ("_order");
  CREATE INDEX "leads_photos_parent_id_idx" ON "leads_photos" USING btree ("_parent_id");
  CREATE INDEX "leads_photos_image_idx" ON "leads_photos" USING btree ("image_id");
  CREATE INDEX "leads_vehicle_idx" ON "leads" USING btree ("vehicle_id");
  CREATE INDEX "leads_updated_at_idx" ON "leads" USING btree ("updated_at");
  CREATE INDEX "leads_created_at_idx" ON "leads" USING btree ("created_at");
  CREATE INDEX "financing_partners_individual_requirements_order_idx" ON "financing_partners_individual_requirements" USING btree ("_order");
  CREATE INDEX "financing_partners_individual_requirements_parent_id_idx" ON "financing_partners_individual_requirements" USING btree ("_parent_id");
  CREATE INDEX "financing_partners_business_requirements_order_idx" ON "financing_partners_business_requirements" USING btree ("_order");
  CREATE INDEX "financing_partners_business_requirements_parent_id_idx" ON "financing_partners_business_requirements" USING btree ("_parent_id");
  CREATE INDEX "financing_partners_additional_requirements_order_idx" ON "financing_partners_additional_requirements" USING btree ("_order");
  CREATE INDEX "financing_partners_additional_requirements_parent_id_idx" ON "financing_partners_additional_requirements" USING btree ("_parent_id");
  CREATE INDEX "financing_partners_benefits_order_idx" ON "financing_partners_benefits" USING btree ("_order");
  CREATE INDEX "financing_partners_benefits_parent_id_idx" ON "financing_partners_benefits" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "financing_partners_slug_idx" ON "financing_partners" USING btree ("slug");
  CREATE INDEX "financing_partners_updated_at_idx" ON "financing_partners" USING btree ("updated_at");
  CREATE INDEX "financing_partners_created_at_idx" ON "financing_partners" USING btree ("created_at");
  CREATE INDEX "insurance_partners_updated_at_idx" ON "insurance_partners" USING btree ("updated_at");
  CREATE INDEX "insurance_partners_created_at_idx" ON "insurance_partners" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_vehicles_id_idx" ON "payload_locked_documents_rels" USING btree ("vehicles_id");
  CREATE INDEX "payload_locked_documents_rels_brands_id_idx" ON "payload_locked_documents_rels" USING btree ("brands_id");
  CREATE INDEX "payload_locked_documents_rels_vehicle_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("vehicle_categories_id");
  CREATE INDEX "payload_locked_documents_rels_leads_id_idx" ON "payload_locked_documents_rels" USING btree ("leads_id");
  CREATE INDEX "payload_locked_documents_rels_financing_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("financing_partners_id");
  CREATE INDEX "payload_locked_documents_rels_insurance_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("insurance_partners_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "home_page_value_props_order_idx" ON "home_page_value_props" USING btree ("_order");
  CREATE INDEX "home_page_value_props_parent_id_idx" ON "home_page_value_props" USING btree ("_parent_id");
  CREATE INDEX "home_page_hero_image_idx" ON "home_page" USING btree ("hero_image_id");
  CREATE INDEX "services_content_workshop_services_order_idx" ON "services_content_workshop_services" USING btree ("_order");
  CREATE INDEX "services_content_workshop_services_parent_id_idx" ON "services_content_workshop_services" USING btree ("_parent_id");
  CREATE INDEX "services_content_parts_highlights_order_idx" ON "services_content_parts_highlights" USING btree ("_order");
  CREATE INDEX "services_content_parts_highlights_parent_id_idx" ON "services_content_parts_highlights" USING btree ("_parent_id");
  CREATE INDEX "services_content_services_list_order_idx" ON "services_content_services_list" USING btree ("_order");
  CREATE INDEX "services_content_services_list_parent_id_idx" ON "services_content_services_list" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "vehicles_gallery" CASCADE;
  DROP TABLE "vehicles_highlights" CASCADE;
  DROP TABLE "vehicles" CASCADE;
  DROP TABLE "brands" CASCADE;
  DROP TABLE "vehicle_categories" CASCADE;
  DROP TABLE "leads_photos" CASCADE;
  DROP TABLE "leads" CASCADE;
  DROP TABLE "financing_partners_individual_requirements" CASCADE;
  DROP TABLE "financing_partners_business_requirements" CASCADE;
  DROP TABLE "financing_partners_additional_requirements" CASCADE;
  DROP TABLE "financing_partners_benefits" CASCADE;
  DROP TABLE "financing_partners" CASCADE;
  DROP TABLE "insurance_partners" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "home_page_value_props" CASCADE;
  DROP TABLE "home_page" CASCADE;
  DROP TABLE "services_content_workshop_services" CASCADE;
  DROP TABLE "services_content_parts_highlights" CASCADE;
  DROP TABLE "services_content_services_list" CASCADE;
  DROP TABLE "services_content" CASCADE;
  DROP TYPE "public"."enum_vehicles_status";
  DROP TYPE "public"."enum_vehicles_currency";
  DROP TYPE "public"."enum_vehicles_transmission";
  DROP TYPE "public"."enum_vehicles_fuel_type";
  DROP TYPE "public"."enum_vehicles_drivetrain";
  DROP TYPE "public"."enum_vehicles_origin";
  DROP TYPE "public"."enum_leads_lead_type";
  DROP TYPE "public"."enum_leads_status";
  DROP TYPE "public"."enum_leads_expected_currency";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_site_settings_default_display_currency";
  DROP TYPE "public"."enum_home_page_value_props_icon";`)
}
