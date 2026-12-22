import { useEffect, useState } from "react";
import { useI18n } from "../../../i18n";
import { useApp } from "../../../state/AppContext";
import {
  enterpriseDirectory,
  type Directory,
} from "../../../services/enterpriseDirectory";

// 打开和手动重读均只查询当前邮箱的本机名单，同时取得最新的拦截状态。
export function useDirectory(accountId: string) {
  const { workspace } = useApp();
  const profileId = workspace.activeProfileId;
  const { t } = useI18n();
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<{
    profileId: string;
    accountId: string;
    reload: number;
    directory?: Directory;
    failed?: boolean;
  }>();
  const current =
    result?.accountId === accountId && result.profileId === profileId
      ? result
      : undefined;
  const busy = !!accountId && current?.reload !== reload;
  useEffect(() => {
    if (!accountId) return;
    let active = true;
    async function loadCached() {
      try {
        const directory = await enterpriseDirectory.load(profileId, accountId);
        if (active)
          setResult({
            profileId,
            accountId,
            reload,
            directory: directory ?? undefined,
          });
      } catch {
        if (!active) return;
        setResult((last) => ({
          profileId,
          accountId,
          reload,
          failed: true,
          directory:
            last?.profileId === profileId && last.accountId === accountId
              ? last.directory
              : undefined,
        }));
      }
    }
    void loadCached();
    return () => {
      active = false;
    };
  }, [accountId, profileId, reload]);
  function refresh() {
    if (!accountId || busy) return;
    setReload((n) => n + 1);
  }
  const error = !busy && current?.failed ? t("enterprise.readFailed") : "";
  return { directory: current?.directory, busy, error, refresh };
}
