import { useState, type ReactNode } from "react";
import { useI18n } from "../../../i18n";
import { CustomSelect } from "../../common/CustomSelect";
import { Icon } from "../../common/Icon";
import { Button } from "../../ui/button";
import type { Department } from "./departments";

interface Props {
  tree: Map<string, Department>;
  total: number;
  value: string;
  choose: (path: string) => void;
}

export function DepartmentTree({ tree, total, value, choose }: Props) {
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState(new Set<string>());
  const options: Department[] = [];
  function rows(
    branch: Map<string, Department>,
    level = 0,
    visible = true,
  ): ReactNode {
    return Array.from(branch.values(), (node) => {
      options.push(node);
      const expanded = !collapsed.has(node.path);
      const children = rows(node.children, level + 1, visible && expanded);
      if (!visible) return null;
      return (
        <div key={node.path}>
          <div
            className="ed-branch"
            data-active={value === node.path}
            style={{ paddingInlineStart: Math.min(5, level) * 13 + 4 }}
          >
            {node.children.size > 0 ? (
              <Button
                variant="plain"
                className="ed-toggle"
                aria-expanded={expanded}
                aria-label={t(
                  expanded ? "enterprise.collapse" : "enterprise.expand",
                  { name: node.name },
                )}
                onClick={() => {
                  const next = new Set(collapsed);
                  if (expanded) next.add(node.path);
                  else next.delete(node.path);
                  setCollapsed(next);
                }}
              >
                <Icon
                  name={expanded ? "chevronDown" : "chevronRight"}
                  size={13}
                />
              </Button>
            ) : (
              <span className="ed-leaf">
                <Icon name="folder" size={14} />
              </span>
            )}
            <Button
              variant="plain"
              className="ed-dept"
              aria-pressed={value === node.path}
              title={node.path}
              onClick={() => choose(node.path)}
            >
              <span className="truncate">{node.name}</span>
              <span>{node.count}</span>
            </Button>
          </div>
          {children}
        </div>
      );
    });
  }
  const branches = rows(tree);
  return (
    <>
      <nav className="ed-tree" aria-label={t("enterprise.organization")}>
        <h3>{t("enterprise.organization")}</h3>
        <div className="ed-branch" data-active={!value}>
          <span className="ed-leaf">
            <Icon name="users" size={16} />
          </span>
          <Button
            className="ed-dept"
            variant="plain"
            aria-pressed={!value}
            onClick={() => choose("")}
          >
            <span>{t("enterprise.all")}</span>
            <span>{total}</span>
          </Button>
        </div>
        {branches}
      </nav>
      <div className="ed-dept-mobile">
        <CustomSelect
          compact
          fullWidth
          ariaLabel={t("enterprise.organization")}
          searchLabel={t("enterprise.organization")}
          value={value}
          onChange={choose}
          options={[
            { value: "", label: t("enterprise.all") + " (" + total + ")" },
            ...options.map((node) => ({
              value: node.path,
              label: node.path + " (" + node.count + ")",
            })),
          ]}
        />
      </div>
    </>
  );
}
