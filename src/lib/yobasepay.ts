/**
 * YoBasePay API wrapper.
 * Docs: https://yobasepay.net
 * Endpoint: GET https://yobasepay.net/api.php?action=...
 */

const BASE_URL = "https://yobasepay.net/api.php";
const API_KEY = process.env.YOBASEPAY_API_KEY ?? "";

export interface CreatePaymentResult {
  success: boolean;
  trxId?: string;
  qrImageUrl?: string;
  expiredAt?: string;
  amount?: number;
  error?: string;
}

/**
 * Buat transaksi pembayaran QRIS dinamis.
 * amount: jumlah dalam Rupiah (integer)
 * Memanggil ?action=createpayment&apikey=...&amount=...
 */
export async function createPayment(amount: number): Promise<CreatePaymentResult> {
  if (!API_KEY) {
    return { success: false, error: "YOBASEPAY_API_KEY tidak dikonfigurasi." };
  }

  try {
    const url = `${BASE_URL}?action=createpayment&apikey=${encodeURIComponent(API_KEY)}&amount=${amount}`;
    const res = await fetch(url, {
      method: "GET",
      headers: { "Accept": "application/json" },
      // Timeout 10 detik
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      return {
        success: false,
        error: `YoBasePay API error: HTTP ${res.status}`,
      };
    }

    const data = await res.json() as {
      status?: boolean | number;
      data?: {
        trx_id?: string;
        qr_image?: string;
        expired_at?: string;
        amount?: number;
      };
      message?: string;
    };

    // YoBasePay: { status: true/false, data: {...}, message: "..." }
    const ok = data.status === true || data.status === 1;
    if (!ok || !data.data) {
      return {
        success: false,
        error: data.message ?? "Gagal membuat transaksi YoBasePay.",
      };
    }

    return {
      success: true,
      trxId: data.data.trx_id,
      qrImageUrl: data.data.qr_image,
      expiredAt: data.data.expired_at,
      amount: data.data.amount,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, error: `Koneksi ke YoBasePay gagal: ${msg}` };
  }
}

export interface CheckPaymentResult {
  success: boolean;
  status?: "SUCCESS" | "PENDING" | "EXPIRED" | "FAILED";
  amount?: number;
  error?: string;
}

/**
 * Cek status transaksi dari SERVER (endpoint publik YoBasePay, tanpa API key).
 * Server tidak pernah mempercayai klaim "sudah bayar" dari browser; status
 * selalu ditanyakan langsung ke YoBasePay di sini.
 */
export async function checkPayment(trxId: string): Promise<CheckPaymentResult> {
  try {
    const res = await fetch(
      `${BASE_URL}?action=check_public&trxid=${encodeURIComponent(trxId)}`,
      { headers: { Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(8_000) },
    );
    if (!res.ok) return { success: false, error: `HTTP ${res.status}` };
    const data = (await res.json()) as {
      status?: boolean | number;
      data?: { status?: string; amount?: number | string };
      message?: string;
    };
    if (!(data.status === true || data.status === 1) || !data.data) {
      return { success: false, error: data.message ?? "Transaksi tidak ditemukan." };
    }
    const raw = String(data.data.status ?? "").toUpperCase();
    const status: CheckPaymentResult["status"] =
      raw === "SUCCESS" || raw === "PAID" ? "SUCCESS"
        : raw === "EXPIRED" ? "EXPIRED"
        : raw === "FAILED" || raw === "CANCELLED" || raw === "CANCELED" ? "FAILED"
        : "PENDING";
    const amount = data.data.amount != null ? Number(data.data.amount) : undefined;
    return { success: true, status, amount: Number.isFinite(amount) ? amount : undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}
