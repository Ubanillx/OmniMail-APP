import { useI18n } from "../../i18n";
import { Icon } from "../common/Icon";

export function SpaceChoice({
  name,
  current,
  locked,
}: {
  name: string;
  current: boolean;
  locked: boolean;
}) {
  const { t } = useI18n();
  return (
    <>
      <span
        className="truncate"
        onMouseEnter={({ currentTarget }) => {
          currentTarget.title =
            currentTarget.scrollWidth > currentTarget.clientWidth ? name : "";
        }}
      >
        {name}
      </span>
      {locked && (
        <span
          className="space-lock"
          role="img"
          aria-label={t("overlays.profLocked")}
        >
          <Icon name="lock" size={14} />
        </span>
      )}
      {current && <Icon name="check" className="space-check" size={16} />}
    </>
  );
}
