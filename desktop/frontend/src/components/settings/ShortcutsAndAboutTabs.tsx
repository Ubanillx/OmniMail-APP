import { SettingDescription } from "./SettingDescription";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Kbd } from "../ui/kbd";
import { getShortcutGroups, useI18n } from "../../i18n";
import {
  DEFAULT_GITHUB_RELEASES_URL,
  OFFICIAL_WEBSITE_URL,
} from "../../services/updaterApi";
import { useApp } from "../../state/AppContext";
import { openSafeExternalUrl } from "../../state/desktopActions";
import { adaptShortcutKeys, isMacClient } from "../../utils/platform";
import { resolveUpdaterPlatformCopy } from "../../utils/updaterPlatformKeys";
import { Icon } from "../common/Icon";
import { AboutVersionCard } from "./AboutVersionCard";
import { SwitchRow } from "./SwitchRow";

export function ShortcutsTab() {
  const { updateStore } = useApp();
  const { lang } = useI18n();
  const isMac = isMacClient(updateStore.buildInfo.platform);
  const groups = getShortcutGroups(lang);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {groups.map((group) => (
        <div key={group.group} className="settings-card">
          <strong style={{ fontSize: 14 }}>{group.group}</strong>
          {group.items.map((item) => (
            <div key={item.desc} className="settings-row">
              <span style={{ fontSize: 13 }}>{item.desc}</span>
              <span className="row" style={{ gap: 4 }}>
                {adaptShortcutKeys(item.keys, isMac).map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function AboutTab() {
  const { workspace, updateStore } = useApp();
  const { t } = useI18n();
  const { buildInfo, prefs, checkResult, progress } = updateStore;
  const platformCopy = resolveUpdaterPlatformCopy(
    buildInfo.platform,
    buildInfo.packageType,
    progress?.filePath || checkResult?.assetName,
  );
  const activeChannel = prefs.updateChannel === "beta" ? "beta" : "stable";
  const githubReleaseUrl =
    checkResult?.releaseUrl || DEFAULT_GITHUB_RELEASES_URL;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <AboutVersionCard />

      <div className="settings-card">
        <strong style={{ fontSize: 14 }}>
          {t("updater.aboutPrefsCardTitle")}
        </strong>

        <SwitchRow
          heading={t("updater.aboutAutoCheckTitle")}
          desc={t("updater.aboutAutoCheckDesc")}
          checked={prefs.autoCheckUpdates}
          onChange={(v) => void updateStore.setAutoCheck(v)}
        />

        <div className="settings-row">
          <SettingDescription
            heading={t("updater.aboutChannelTitle")}
            desc={t("updater.aboutChannelDesc")}
          />

          <div
            className="about-channel-seg"
            role="group"
            aria-label={t("updater.aboutChannelTitle")}
          >
            <Button
              variant="plain"
              className={`about-channel-seg-btn${activeChannel === "stable" ? " active" : ""}`}
              onClick={() => void updateStore.setChannel("stable")}
            >
              {t("updater.aboutChannelStable")}
            </Button>
            <Button
              variant="plain"
              className={`about-channel-seg-btn${activeChannel === "beta" ? " active" : ""}`}
              onClick={() => void updateStore.setChannel("beta")}
            >
              {t("updater.aboutChannelBeta")}
            </Button>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--text-ink)",
              }}
            >
              {t("updater.aboutSecurityTitle")}
            </div>
            <div
              className="text-xs text-muted"
              style={{ marginTop: 2, lineHeight: 1.5 }}
            >
              {t(platformCopy.aboutSecurityDescKey)}
            </div>
          </div>
          <Badge variant="success" style={{ flexShrink: 0 }}>
            <Icon name="shield" size={13} />
            <span>{t("updater.aboutSecurityBadge")}</span>
          </Badge>
        </div>
      </div>

      <div className="settings-card">
        <strong style={{ fontSize: 14 }}>
          {t("updater.aboutLinksCardTitle")}
        </strong>
        <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void openSafeExternalUrl(OFFICIAL_WEBSITE_URL)}
          >
            <Icon name="external" size={13} />
            <span>{t("updater.aboutOfficialWebsiteBtn")}</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void openSafeExternalUrl(githubReleaseUrl)}
          >
            <Icon name="external" size={13} />
            <span>{t("updater.aboutGithubReleasesBtn")}</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              workspace.setOverlay({ type: "legal-doc", doc: "terms" })
            }
          >
            {t("updater.aboutTermsCleanBtn")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              workspace.setOverlay({ type: "legal-doc", doc: "privacy" })
            }
          >
            {t("updater.aboutPrivacyCleanBtn")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              workspace.setOverlay({
                type: "diagnostics",
                accountId: workspace.accounts[0]?.id ?? "acc-gmail",
              })
            }
          >
            {t("settings.aboutExportDiagBtn")}
          </Button>
        </div>
      </div>
    </div>
  );
}
