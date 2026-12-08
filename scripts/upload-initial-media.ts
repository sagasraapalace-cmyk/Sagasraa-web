/**
 * Uploads all 15 initial Sagasraa photographs from public/images/sagasraa/
 * to the Supabase Storage bucket `site-media` and updates `media_assets.public_url`.
 *
 * Run once after applying SQL migrations:
 *   npm run seed:media
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment."
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const IMAGES_DIR = path.join(process.cwd(), "public", "images", "sagasraa");
const BUCKET = "site-media";

async function main() {
  const files = fs
    .readdirSync(IMAGES_DIR)
    .filter((f) => /\.(webp|jpe?g|png|avif)$/i.test(f))
    .sort();

  console.log(`Found ${files.length} Sagasraa media assets to upload...`);

  for (const filename of files) {
    const slug = path.parse(filename).name;
    const filePath = path.join(IMAGES_DIR, filename);
    const buffer = fs.readFileSync(filePath);
    const storagePath = `initial/${filename}`;
    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === ".webp"
        ? "image/webp"
        : ext === ".png"
          ? "image/png"
          : "image/jpeg";

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, buffer, { contentType, upsert: true });

    if (uploadError) {
      console.error(`Failed to upload ${filename}:`, uploadError.message);
      continue;
    }

    const { data: urlData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(storagePath);

    const { error: updateError } = await supabase
      .from("media_assets")
      .update({
        storage_path: storagePath,
        public_url: urlData.publicUrl,
        file_size_bytes: buffer.byteLength,
      })
      .eq("slug", slug);

    if (updateError) {
      console.error(`Uploaded ${filename} but DB update failed:`, updateError.message);
    } else {
      console.log(`Uploaded & linked: ${slug} -> ${urlData.publicUrl}`);
    }
  }

  console.log("Initial Sagasraa media upload complete.");
}

main().catch((err) => {
  console.error("Unexpected error during media upload:", err);
  process.exit(1);
});
