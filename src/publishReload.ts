import { makeToken } from "./reload";

/**
 * Ghi public/reload.json lên GitHub bằng GitHub Contents API.
 * Dùng chung cho trang /?reload=all và nút "Tải lại tất cả" trong app.
 */

export const REPO = "longcaotien/on_tn_ly";
export const RELOAD_FILE_PATH = "public/reload.json";
export const GH_TOKEN_STORAGE_KEY = "song-va-anh-sang:gh-token";
const API = "https://api.github.com";

function utf8ToBase64(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

export function getStoredGitHubToken(): string {
  try {
    return window.localStorage.getItem(GH_TOKEN_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function storeGitHubToken(token: string) {
  try {
    window.localStorage.setItem(GH_TOKEN_STORAGE_KEY, token);
  } catch {
    /* bỏ qua */
  }
}

/** Ghi mốc mới; trả về mốc đã ghi. Ném lỗi kèm thông báo tiếng Việt nếu thất bại. */
export async function publishReloadToken(ghToken: string, stamp = makeToken()): Promise<string> {
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${ghToken.trim()}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const existing = await fetch(`${API}/repos/${REPO}/contents/${RELOAD_FILE_PATH}`, { headers });
  let sha: string | undefined;
  if (existing.ok) {
    sha = ((await existing.json()) as { sha?: string }).sha;
  } else if (existing.status === 401) {
    throw new Error("Token không hợp lệ hoặc đã bị thu hồi.");
  } else if (existing.status !== 404) {
    throw new Error(`Không đọc được ${RELOAD_FILE_PATH} (HTTP ${existing.status}).`);
  }

  const body: Record<string, unknown> = {
    message: `chore(reload): yêu cầu tải lại toàn bộ thiết bị (${stamp})`,
    content: utf8ToBase64(`${JSON.stringify({ version: stamp }, null, 2)}\n`),
    branch: "main",
  };
  if (sha) body.sha = sha;

  const put = await fetch(`${API}/repos/${REPO}/contents/${RELOAD_FILE_PATH}`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!put.ok) {
    const detail = await put.text();
    const hint = put.status === 403 || put.status === 404 ? " (kiểm tra quyền Contents: Read and write)" : "";
    throw new Error(`GitHub từ chối ghi file: HTTP ${put.status}${hint}. ${detail.slice(0, 160)}`);
  }
  return stamp;
}

/** Đồng bộ ngay các tab cùng trình duyệt, không cần chờ 60 giây. */
export function notifyLocalTabs(stamp: string) {
  try {
    window.localStorage.setItem("song-va-anh-sang:reload-token", stamp);
    window.localStorage.setItem("song-va-anh-sang:reload-seen", stamp);
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel("song-va-anh-sang:reload");
      channel.postMessage({ type: "reload", token: stamp, forceCacheBust: true });
      channel.close();
    }
  } catch {
    /* bỏ qua */
  }
}
