import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "lead_media" (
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
  	"sizes_thumbnail_filename" varchar
  );
  
  ALTER TABLE "leads_photos" DROP CONSTRAINT "leads_photos_image_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "lead_media_id" integer;
  CREATE INDEX "lead_media_updated_at_idx" ON "lead_media" USING btree ("updated_at");
  CREATE INDEX "lead_media_created_at_idx" ON "lead_media" USING btree ("created_at");
  CREATE UNIQUE INDEX "lead_media_filename_idx" ON "lead_media" USING btree ("filename");
  CREATE INDEX "lead_media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "lead_media" USING btree ("sizes_thumbnail_filename");
  ALTER TABLE "leads_photos" ADD CONSTRAINT "leads_photos_image_id_lead_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."lead_media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_lead_media_fk" FOREIGN KEY ("lead_media_id") REFERENCES "public"."lead_media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_lead_media_id_idx" ON "payload_locked_documents_rels" USING btree ("lead_media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "lead_media" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "lead_media" CASCADE;
  ALTER TABLE "leads_photos" DROP CONSTRAINT "leads_photos_image_id_lead_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_lead_media_fk";
  
  DROP INDEX "payload_locked_documents_rels_lead_media_id_idx";
  ALTER TABLE "leads_photos" ADD CONSTRAINT "leads_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "lead_media_id";`)
}
