import { APP_VERSION } from "./version";

/**
 * "Tải lại tất cả thiết bị" không cần backend.
 *
 * Có 3 cơ chế phối hợp:
 * 1) localStorage + storage event: đồng bộ GIỮA CÁC TAB cùng trình duyệt.
 * 2) BroadcastChannel: nhanh hơn storage event, cùng trình duyệt.
 * 3) public/reload.json: file tĩnh trên GitHub Pages, dùng `?t=` để phá cache.
 *    Mọi máy đang mở app (kể cả máy đã cache bundle cũ) sẽ tải file này 1 lần/phút;
 *    khi thấy token mới hơn token lúc trang được tải, app tự window.location.reload().
 * 4) Nút "Cập nhật ngay": quét lại ngay lập tức, không chờ 60 giây.
 *
 * Cơ chế 1–2 không phá được cache trình duyệt, nên các tab chỉ reload nếu
 * được tải lại (reload thường hoặc bấm "Cập nhật ngay" có phá cache).
 */

const TOKEN_KEY = "song-va-anh-sang:reload-token";
const SEEN_KEY = "song-va-anh-sang:reload-seen";
const CHANNEL_NAME = "song-va-anh-sang:reload";
const POLL_INTERVAL_MS = 60_000;

type ReloadMessage = {
  type: "reload";
  token: string;
  forceCacheBust?: boolean;
};

function writeStoredToken(token: string) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* trình duyệt chặn localStorage — bỏ qua */
  }
}

function readSeenToken(): string {
  try {
    return window.localStorage.getItem(SEEN_KEY) ?? "";
  } catch {
    return "";
  }
}

function markSeen(token: string) {
  try {
    window.localStorage.setItem(SEEN_KEY, token);
  } catch {
    /* bỏ qua */
  }
}

function compared(value: string | null | undefined): string {
  const token = (value ?? "").trim();
  return token === "" ? "0" : token;
}

async function fetchPublishedVersion(forceCacheBust = false): Promise<string | null> {
  try {
    const url = new URL("./reload.json", window.location.href);
    url.searchParams.set("t", `${forceCacheBust ? Date.now() : Math.floor(Date.now() / POLL_INTERVAL_MS)}`);
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;
    const data = (await response.json()) as { version?: string; token?: string };
    return compared(data.version ?? data.token ?? null);
  } catch {
    return null;
  }
}

function reloadWithCacheBust() {
  const url = new URL(window.location.href);
  url.searchParams.set("v", `${Date.now()}`);
  window.location.replace(url.toString());
}

/**
 * Gắn vào app một lần. Trả về hàm "cập nhật ngay" để gọi từ UI.
 */
export function startVersionWatch() {
  const bundleToken = compared(APP_VERSION);

  const applyReload = (token: string, forceCacheBust = false) => {
    markSeen(token);
    writeStoredToken(token);
    // Bản mới thường đi kèm file mới → phá cache để chắc chắn nhận được.
    if (forceCacheBust) reloadWithCacheBust();
    else window.location.reload();
  };

  const check = async (forceCacheBust = false) => {
    const published = await fetchPublishedVersion(forceCacheBust);
    if (!published) return false;
    // Lần đầu mở trang: chỉ ghi nhận mốc hiện tại, không tải lại.
    if (readSeenToken() === "") {
      markSeen(published);
      writeStoredToken(published);
      return false;
    }
    if (published === compared(readSeenToken()) || published === bundleToken) return false;
    applyReload(published, true);
    return true;
  };

  // --- 1) Lắng nghe các tab khác ---
  const onStorage = (event: StorageEvent) => {
    if (event.key !== TOKEN_KEY || !event.newValue) return;
    if (compared(event.newValue) === compared(readSeenToken())) return;
    markSeen(event.newValue);
    window.location.reload();
  };
  window.addEventListener("storage", onStorage);

  // --- 2) BroadcastChannel ---
  let channel: BroadcastChannel | undefined;
  if ("BroadcastChannel" in window) {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent<ReloadMessage>) => {
      const message = event.data;
      if (!message || message.type !== "reload") return;
      markSeen(message.token);
      if (message.forceCacheBust) reloadWithCacheBust();
      else window.location.reload();
    };
  }

  // --- 3) Poll file tĩnh trên GitHub Pages ---
  void check();
  const timer = window.setInterval(() => {
    if (document.visibilityState === "visible") void check();
  }, POLL_INTERVAL_MS);
  const onVisible = () => {
    if (document.visibilityState === "visible") void check();
  };
  document.addEventListener("visibilitychange", onVisible);

  return {
    /** Kiểm tra ngay; luôn tải lại trang này lấy bản mới (có phá cache). */
    updateNow: async () => {
      const reloading = await check(true);
      if (!reloading) reloadWithCacheBust();
    },
    /** Ghi token mới cho chính máy này (dùng khi admin vừa phát lệnh). */
    remember: (token: string) => writeStoredToken(token),
    /** Phát lệnh reload tới các tab/cửa sổ cùng trình duyệt. */
    broadcast: (token: string, forceCacheBust = false) => {
      writeStoredToken(token);
      markSeen(token);
      channel?.postMessage({ type: "reload", token, forceCacheBust } satisfies ReloadMessage);
    },
    /** Dọn dẹp khi unmount. */
    stop: () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
      channel?.close();
    },
  };
}

export type VersionWatcher = ReturnType<typeof startVersionWatch>;

/** Mốc thời gian dạng gọn dùng làm token (ISO, sắp xếp được theo chuỗi). */
export function makeToken(date = new Date()): string {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}
