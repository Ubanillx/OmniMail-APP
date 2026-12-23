import { useSyncExternalStore } from "react";

const scopes = ["sync", "full", "older", "retry", "contact"] as const;
export type DownloadScope = (typeof scopes)[number];
interface Download {
  id: string;
  accountId: string;
  folder: string;
  scope: DownloadScope;
  downloadedBytes: number;
  bytesPerSecond: number;
  batchDone: number;
  batchTotal: number;
  finished: boolean;
}

interface Sending {
  jobId: string;
  stage: "sending" | "uploading" | "confirming" | "sent" | "finished";
  writtenBytes: number;
  totalBytes: number;
}

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
function isId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 256;
}

function isDownload(value: unknown): value is Download {
  const item = value as Download | null;
  return (
    !!item &&
    isId(item.id) &&
    isId(item.accountId) &&
    isId(item.folder) &&
    scopes.includes(item.scope) &&
    typeof item.finished === "boolean" &&
    count(item.downloadedBytes) &&
    count(item.bytesPerSecond) &&
    count(item.batchTotal) &&
    item.batchTotal > 0 &&
    count(item.batchDone) &&
    item.batchDone <= item.batchTotal
  );
}

function isSending(value: unknown): value is Sending {
  const item = value as Sending | null;
  if (
    !item ||
    !isId(item.jobId) ||
    !count(item.totalBytes) ||
    !count(item.writtenBytes) ||
    item.writtenBytes > item.totalBytes
  )
    return false;
  switch (item.stage) {
    case "uploading":
      return item.writtenBytes < item.totalBytes;
    case "confirming":
      return item.totalBytes > 0 && item.writtenBytes === item.totalBytes;
    case "sending":
    case "sent":
    case "finished":
      return true;
    default:
      return false;
  }
}

// 只刷新正在展示传输信息的组件。浮层中途打开也能取得最近一次采样。
function snapshot<T>(initial: T) {
  let current = initial;
  const listeners = new Set<() => void>();
  function subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }
  const get = () => current;
  return {
    get,
    set(value: T) {
      current = value;
      listeners.forEach((fn) => fn());
    },
    useValue: () => useSyncExternalStore(subscribe, get, get),
  };
}
const downloads = snapshot<readonly (Download & { lastActivity: number })[]>(
  [],
);
const sending = snapshot<Sending | null>(null);
export const useDownloads = downloads.useValue;
export const useSending = sending.useValue;
let clearSent: number | undefined;

export function updateDownload(value: unknown) {
  if (!isDownload(value)) return;
  const previous = downloads.get().find((d) => d.id === value.id);
  const next = downloads.get().filter((d) => d.id !== value.id);
  if (!value.finished) {
    const active =
      !previous || previous.downloadedBytes !== value.downloadedBytes;
    next.push({
      ...value,
      lastActivity: active ? Date.now() : previous.lastActivity,
    });
  }
  downloads.set(next);
}

export function updateSending(value: unknown) {
  if (!isSending(value)) return;
  const current = sending.get();
  if (current && current.jobId !== value.jobId && value.stage !== "sending")
    return;
  window.clearTimeout(clearSent);
  sending.set(value.stage === "finished" ? null : value);
  if (value.stage === "sent")
    clearSent = window.setTimeout(() => sending.set(null), 1400);
}

export function clearTransfers() {
  window.clearTimeout(clearSent);
  sending.set(null);
  downloads.set([]);
}
