import { useEffect, useState } from "react";
import { makeToken } from "./reload";
import {
  REPO,
  getStoredGitHubToken,
  notifyLocalTabs,
  publishReloadToken,
  storeGitHubToken,
} from "./publishReload";
import { APP_VERSION } from "./version";

/**
 * Trang /?reload=all — "bắn" một mốc phiên bản mới cho tất cả thiết bị
 * chỉ bằng cách mở link trên điện thoại, KHÔNG cần terminal / commit gì.
 *
 * 1. App trên mọi máy tải ./reload.json mỗi 60 giây.
 *    Trang này ghi đè reload.json qua GitHub API thành {"version": "<mốc mới>"}.
 * 2. Thiết bị nào thấy mốc mới hơn mốc nó đã thấy → tự window.location.reload().
 *
 * Cần GitHub token có quyền "Contents: Read and write" cho repo — dán 1 lần,
 * lưu trong localStorage của máy bạn, không gửi đi đâu khác.
 */

type Status = { kind: "idle" | "working" | "done" | "error"; message: string };

export default function ReloadBroadcastPage() {
  const [token, setToken] = useState(getStoredGitHubToken);
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });
  const [stamp, setStamp] = useState(makeToken());

  useEffect(() => {
    document.title = "Tải lại tất cả thiết bị — Sóng Học";
  }, []);

  const publish = async () => {
    if (!token.trim()) {
      setStatus({ kind: "error", message: "Dán GitHub token trước đã." });
      return;
    }
    setStatus({ kind: "working", message: "Đang ghi reload.json lên GitHub…" });
    setStamp(makeToken());
    try {
      const written = await publishReloadToken(token);
      notifyLocalTabs(written);
      setStamp(written);
      setStatus({
        kind: "done",
        message: `Đã phát lệnh lúc ${written}. Thiết bị khác tự tải lại trong ~60 giây (mở lại tab cũng cập nhật ngay).`,
      });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Không ghi được file." });
    }
  };

  return (
    <main className="reload-page">
      <section className="reload-card">
        <p className="micro-label">QUẢN TRỊ</p>
        <h1>Tải lại tất cả thiết bị</h1>
        <p className="reload-intro">
          Ghi một mốc phiên bản mới vào <code>public/reload.json</code>. Mọi máy đang mở trang sẽ thấy mốc
          này trong khoảng 60 giây và tự tải lại đúng một lần.
        </p>

        <label className="reload-field">
          <span>GitHub token (quyền Contents: Read and write)</span>
          <input
            autoComplete="off"
            onChange={(event) => {
              setToken(event.target.value);
              storeGitHubToken(event.target.value);
            }}
            placeholder="ghp_…"
            spellCheck={false}
            type="password"
            value={token}
          />
        </label>
        <p className="reload-hint">
          Token chỉ lưu trong trình duyệt của bạn. Tạo tại GitHub → Settings → Developer settings →
          Fine-grained tokens → chọn repo <code>{REPO}</code>, cấp quyền <strong>Contents: Read and write</strong>.
        </p>

        <div className="reload-actions">
          <button className="button button--dark" disabled={status.kind === "working"} onClick={publish} type="button">
            {status.kind === "working" ? "Đang phát lệnh…" : "Phát lệnh tải lại"}
          </button>
          <a className="reload-back" href="./">← Về trang ôn tập</a>
        </div>

        {status.message ? (
          <p className={`reload-status reload-status--${status.kind}`} role="status">
            {status.message}
          </p>
        ) : null}

        <dl className="reload-meta">
          <div><dt>Mốc sẽ ghi</dt><dd>{stamp}</dd></div>
          <div><dt>Phiên bản bundle</dt><dd>{APP_VERSION}</dd></div>
        </dl>
        <p className="reload-hint reload-hint--warn">
          Máy nào đang mở bản CŨ (chưa từng tải code này) sẽ không tự reload được vì chưa biết kiểm tra —
          khi đó chỉ cần bảo mọi người tải lại một lần.
        </p>
      </section>
    </main>
  );
}
