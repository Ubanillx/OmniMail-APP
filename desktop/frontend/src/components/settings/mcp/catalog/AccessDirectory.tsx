import { useState } from "react";
import { useI18n } from "../../../../i18n";
import { Button } from "../../../ui/button";
import { usePermissionCatalog } from "./PermissionCatalog";
import { PermissionList } from "./PermissionList";
import { catalogFor, groupTools, type Audience } from "./permissions";

export function AccessDirectory({ internal = false }: { internal?: boolean }) {
  const { t } = useI18n();
  const catalog = usePermissionCatalog();
  const [audience, setAudience] = useState<Audience>(
    internal ? "sidebar" : "mcp",
  );
  const tools = catalogFor(catalog, audience);
  const modes = internal
    ? ([
        ["sidebar", "access.sidebar"],
        ["background", "access.background"],
      ] as const)
    : ([
        ["mcp", "mcp.transportMcp"],
        ["api", "mcp.transportApi"],
      ] as const);
  return (
    <section className="settings-card access-directory">
      <div className="access-heading">
        <strong className="settings-section-title">
          {t(internal ? "access.filterLabel" : "access.directory")}
        </strong>
        <div
          className="settings-choice"
          role="group"
          aria-label={t(internal ? "access.internalMode" : "access.protocol")}
        >
          {modes.map(([id, title]) => (
            <Button
              variant="plain"
              className="settings-choice-item"
              key={id}
              aria-pressed={audience === id}
              onClick={() => setAudience(id)}
            >
              {t(title)}
            </Button>
          ))}
        </div>
      </div>
      {internal && (
        <div className="access-note" aria-live="polite">
          <strong>Omni AI</strong>
          <div>
            {t(
              audience === "background"
                ? "access.omniBackground"
                : "access.omniSidebar",
            )}
          </div>
        </div>
      )}
      <div className="access-note">
        {internal && (
          <strong className="block">{t("access.cliEngines")}</strong>
        )}
        {t(
          internal
            ? "access.internalInfo"
            : audience === "api"
              ? "access.apiHint"
              : "access.directoryHint",
        )}
        {audience === "background" && <div>{t("access.backgroundInfo")}</div>}
      </div>
      {catalog.length > 0 && (
        <>
          <div className="access-facts" aria-live="polite">
            <strong>
              {t("access.scopeCount", { count: groupTools(tools).length })} ·{" "}
              {t("access.toolCount", { count: tools.length })}
            </strong>
            {internal && <span>{t("access.internalPolicy")}</span>}
          </div>
          <PermissionList
            key={audience}
            tools={tools}
            audience={audience}
            searchable
          />
        </>
      )}
    </section>
  );
}
