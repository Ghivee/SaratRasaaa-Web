import { NextRequest, NextResponse } from "next/server";
import { sendFonnteMessage } from "@/lib/fonnte";
import { requireAdmin } from "@/lib/security";

const MAX_MESSAGES = 300;

export async function POST(req: NextRequest) {
  try {
    const denied = requireAdmin(req);
    if (denied) return denied;

    const { messages } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Daftar pesan wajib diisi." }, { status: 400 });
    }
    if (messages.length > MAX_MESSAGES) {
      return NextResponse.json({ error: `Maksimal ${MAX_MESSAGES} pesan per kiriman.` }, { status: 400 });
    }

    // Dikirim berurutan dalam kelompok kecil supaya nomor Fonnte tidak
    // ditandai spam oleh WhatsApp karena ratusan pesan serentak.
    const results: { kode: unknown; success: boolean }[] = [];
    for (let i = 0; i < messages.length; i += 5) {
      const chunk = messages.slice(i, i + 5);
      const part = await Promise.all(
        chunk.map(async (msg: { target?: unknown; text?: unknown; kode?: unknown }) => {
          if (typeof msg?.target !== "string" || typeof msg?.text !== "string" || !msg.text.trim()) {
            return { kode: msg?.kode, success: false };
          }
          const success = await sendFonnteMessage(msg.target, msg.text.slice(0, 4000));
          return { kode: msg.kode, success };
        }),
      );
      results.push(...part);
    }

    const successCount = results.filter((r) => r.success).length;
    const failCount = results.length - successCount;

    return NextResponse.json({ success: true, results, successCount, failCount }, { status: 200 });
  } catch (error) {
    console.error("[api/whatsapp/send-bulk]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
