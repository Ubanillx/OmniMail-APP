import { useI18n } from "../../../../i18n";
import { endpointText } from "./endpointText";
import { scopeLabels } from "../mcpPermissions";
import {
  isScope,
  type Access,
  type Audience,
  type PermissionGroup,
} from "./permissions";

export function EndpointList({
  group,
  audience,
  access,
}: {
  group: PermissionGroup;
  audience: Audience;
  access?: Access;
}) {
  const { t } = useI18n();
  const external = audience === "mcp";
  return (
    <div className="access-endpoints">
      {external && group.tools.some((tool) => tool.allAccounts) && (
        <span className="access-note">{t("access.needAll")}</span>
      )}
      {group.tools.map((tool) => {
        const dependency = tool.extraScope;
        const missing =
          dependency &&
          isScope(dependency) &&
          access &&
          !access.scopes.includes(dependency);
        return (
          <div className="access-endpoint" key={tool.name}>
            <code className="selectable">
              {audience === "api" ? tool.http : tool.name}
            </code>
            <div>
              {endpointText(tool.name, audience, access)}
              {tool.internalOnly && (
                <span className="access-condition">
                  {t("access.internalOnly")}
                </span>
              )}
              {external && dependency && isScope(dependency) && (
                <span
                  className={
                    missing ? "access-condition is-missing" : "access-condition"
                  }
                >
                  {t(missing ? "access.missing" : "access.requires", {
                    name: t(scopeLabels[dependency]),
                  })}
                </span>
              )}
            </div>
          </div>
        );
      })}
      {group.scope === "send_mail" && (
        <span className="access-note">
          {t("access.sendHint")} {external && t("access.draftHint")}
        </span>
      )}
    </div>
  );
}
