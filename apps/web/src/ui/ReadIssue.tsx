import { useCallback, useEffect, useState } from 'react';

type Read<T> = () => Promise<T>;

/** Poll one read at a time. A wallet or collection change invalidates the old result immediately.
 * An explicit retry restarts the read without reloading the page or resubmitting a transaction. */
export function useRead<T>(read: Read<T> | null, interval?: number) {
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(n => n + 1), []);
  const [result, setResult] = useState<{ read: Read<T>; attempt: number; data: T | null; failed: boolean }>();
  useEffect(() => {
    if (!read) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const data = await read();
        if (!stopped) setResult({ read, attempt, data, failed: false });
      } catch {
        if (!stopped) setResult({ read, attempt, data: null, failed: true });
      }
      if (!stopped && interval) timer = setTimeout(poll, interval);
    };
    void poll();
    return () => { stopped = true; clearTimeout(timer); };
  }, [read, interval, attempt]);
  const current = result && result.read === read && (!result.failed || result.attempt === attempt) ? result : null;
  return { data: current?.data ?? null, failed: current?.failed ?? false, retry };
}

export function ReadIssue({ children, retry }: { children: React.ReactNode; retry: () => void }) {
  return (
    <div className="read-issue">
      <span role="status">{children}</span>
      <button type="button" className="btn btn-ghost btn-sm" onClick={retry}>Try again</button>
    </div>
  );
}
