// Cloudflare Pages Function: POST /api/cfs
// Menyimpan usulan topik (Call for Speakers) ke database D1 (binding: DB).
import { CFS_CATEGORIES, CFS_LIMITS } from "../../src/data/cfs";

interface Env {
  DB?: {
    prepare(sql: string): {
      bind(...values: unknown[]): { run(): Promise<unknown> };
    };
  };
  // Bila diisi, setiap kiriman wajib lolos verifikasi Turnstile.
  TURNSTILE_SECRET_KEY?: string;
}

interface Context {
  request: Request;
  env: Env;
}

const MAX_BODY_LENGTH = 20_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

function isHttpUrl(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

async function verifyTurnstile(secret: string, token: string, ip: string | null) {
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  // Wajib JSON: form lintas situs tidak bisa mengirim tipe ini tanpa preflight CORS.
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return fail(415, "Format data tidak didukung.");
  }

  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_LENGTH) return fail(413, "Data yang dikirim terlalu besar.");
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) throw new Error("bukan objek");
    input = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "Data yang dikirim tidak valid.");
  }

  const text = (key: string) => {
    const value = input[key];
    return typeof value === "string" ? value.trim() : "";
  };

  // Honeypot: manusia tidak melihat kolom ini. Balas sukses agar bot tidak mencoba lagi.
  if (text("hpField")) {
    console.warn("Usulan topik dibuang: honeypot terisi.");
    return Response.json({ ok: true }, { status: 201 });
  }

  const name = text("name");
  const email = text("email");
  const topic = text("topic");
  const category = text("category");
  const summary = text("summary");
  const profileUrl = text("profileUrl");

  if (!name || !email || !topic || !summary) {
    return fail(400, "Mohon lengkapi nama, email, judul topik, dan ringkasan.");
  }
  if (
    name.length > CFS_LIMITS.name ||
    email.length > CFS_LIMITS.email ||
    topic.length > CFS_LIMITS.topic ||
    summary.length > CFS_LIMITS.summary ||
    profileUrl.length > CFS_LIMITS.profileUrl
  ) {
    return fail(400, "Isian melebihi batas panjang yang diizinkan.");
  }
  if (!EMAIL_PATTERN.test(email)) return fail(400, "Alamat email tidak valid.");
  if (!CFS_CATEGORIES.some((item) => item.value === category)) {
    return fail(400, "Kategori topik tidak valid.");
  }
  if (profileUrl && !isHttpUrl(profileUrl)) {
    return fail(400, "Tautan profil harus diawali http:// atau https://.");
  }

  if (!env.DB) {
    console.error("Binding D1 'DB' belum dikonfigurasi.");
    return fail(503, "Layanan pengajuan belum tersedia. Silakan coba lagi nanti.");
  }

  try {
    if (env.TURNSTILE_SECRET_KEY) {
      const token = text("turnstileToken");
      const ip = request.headers.get("cf-connecting-ip");
      if (!token) {
        console.error("Token Turnstile kosong. Pastikan NEXT_PUBLIC_TURNSTILE_SITE_KEY terisi saat build.");
      }
      if (!token || !(await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, ip))) {
        return fail(403, "Verifikasi anti-bot gagal. Silakan coba lagi.");
      }
    }

    await env.DB.prepare(
      `INSERT INTO cfs_submissions (full_name, email, topic_title, category, summary, profile_url)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(name, email, topic, category, summary, profileUrl || null)
      .run();
  } catch (error) {
    console.error("Gagal menyimpan usulan topik:", error);
    return fail(500, "Usulan belum tersimpan karena gangguan server. Silakan coba lagi.");
  }

  return Response.json({ ok: true }, { status: 201 });
}
