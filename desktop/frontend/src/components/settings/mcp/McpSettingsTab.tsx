import { useEffect } from "react";
import { useApp } from "../../../state/AppContext";
import { McpAuditLogCard } from "./McpAuditLogCard";
import { McpClientsCard } from "./McpClientsCard";
import { McpHeaderStatusBadge } from "./McpHeaderControls";
import { McpKeyModal } from "./McpKeyModal";
import { QuickConnect } from "./QuickConnect";
import { McpStatusCard } from "./McpStatusCard";

export { McpHeaderStatusBadge };

export function McpSettingsTab() {
  const {
    mcpStore: { refreshAll },
    workspace,
  } = useApp();
  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  return (
    <div className="mcp-settings-stage">
      <QuickConnect key={workspace.activeProfileId} />
      <McpStatusCard />
      <McpClientsCard />
      <McpAuditLogCard />
      <McpKeyModal />
    </div>
  );
}
