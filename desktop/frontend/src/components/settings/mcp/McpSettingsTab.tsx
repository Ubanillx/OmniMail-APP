import { useEffect } from "react";
import { useApp } from "../../../state/AppContext";
import { McpAuditLogCard } from "./McpAuditLogCard";
import { McpClientsCard } from "./McpClientsCard";
import { McpHeaderStatusBadge } from "./McpHeaderControls";
import { McpKeyModal } from "./McpKeyModal";
import { McpStatusCard } from "./McpStatusCard";

export { McpHeaderStatusBadge };

export function McpSettingsTab() {
  const { refreshAll } = useApp().mcpStore;
  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  return (
    <div className="mcp-settings-stage">
      <McpStatusCard />
      <McpClientsCard />
      <McpAuditLogCard />
      <McpKeyModal />
    </div>
  );
}
