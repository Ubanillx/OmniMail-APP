import { Button } from "../ui/button";
import { useI18n } from "../../i18n";
import type { ProviderCatalogItem, ProviderId } from "../../types/account";
import { Icon } from "../common/Icon";
import { ProviderIcon } from "../common/ProviderIcon";
import { Tooltip } from "../common/Tooltip";

export function ProviderOptionCard({
  item,
  onSelect,
}: {
  item: ProviderCatalogItem;
  onSelect: (item: ProviderCatalogItem) => void;
}) {
  return (
    <Button
      variant="plain"
      className="aam-provider-card"
      onClick={() => onSelect(item)}
    >
      <div className="aam-card-main">
        <ProviderIcon provider={item.id} size={34} />
        <div className="aam-card-meta">
          <Tooltip label={item.name} onlyWhenTruncated>
            <span className="aam-card-name truncate">{item.name}</span>
          </Tooltip>
          <span className="aam-card-badge">{item.badgeText}</span>
          <Tooltip label={item.subtitle} onlyWhenTruncated>
            <span className="aam-card-sub truncate">{item.subtitle}</span>
          </Tooltip>
        </div>
      </div>
    </Button>
  );
}

export function CustomBalanceCard({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  const title = t("onboarding.pickerCustomCardTitle");
  const sub = t("onboarding.pickerCustomCardSub");
  return (
    <Button
      variant="plain"
      className="aam-provider-card is-custom-balance"
      onClick={onClick}
    >
      <div className="aam-card-main">
        <ProviderIcon provider="imap" size={34} />
        <div className="aam-card-meta">
          <Tooltip label={title} onlyWhenTruncated>
            <span className="aam-card-name truncate">{title}</span>
          </Tooltip>
          <span className="aam-card-badge">
            {t("onboarding.pickerCustomCardBadge")}
          </span>
          <Tooltip label={sub} onlyWhenTruncated>
            <span className="aam-card-sub truncate">{sub}</span>
          </Tooltip>
        </div>
      </div>
    </Button>
  );
}

export function EnterpriseExtraBanners({
  onSelectOAuth,
  onOpenManualImap,
}: {
  onSelectOAuth: (provider: ProviderId) => void;
  onOpenManualImap: () => void;
}) {
  const { t } = useI18n();
  const oauthTitle = t("onboarding.pickerEnterpriseOAuthTitle");
  const oauthSub = t("onboarding.pickerEnterpriseOAuthSub");
  const manualTitle = t("onboarding.pickerEnterpriseManualTitle");
  const manualSub = t("onboarding.pickerEnterpriseManualSub");

  return (
    <div className="aam-ent-extras">
      <div className="aam-ent-banner">
        <div className="aam-ent-banner-meta">
          <Tooltip label={oauthTitle} onlyWhenTruncated>
            <strong className="aam-card-name truncate">{oauthTitle}</strong>
          </Tooltip>
          <Tooltip label={oauthSub} onlyWhenTruncated>
            <span className="aam-card-sub truncate">{oauthSub}</span>
          </Tooltip>
        </div>
        <div className="aam-ent-banner-actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onSelectOAuth("outlook")}
          >
            {t("onboarding.pickerEnterpriseM365Btn")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onSelectOAuth("gmail")}
          >
            {t("onboarding.pickerEnterpriseGwsBtn")}
          </Button>
        </div>
      </div>

      <div className="aam-ent-banner">
        <div className="aam-card-main">
          <ProviderIcon provider="imap" size={34} />
          <div className="aam-card-meta">
            <Tooltip label={manualTitle} onlyWhenTruncated>
              <strong className="aam-card-name truncate">{manualTitle}</strong>
            </Tooltip>
            <Tooltip label={manualSub} onlyWhenTruncated>
              <span className="aam-card-sub truncate">{manualSub}</span>
            </Tooltip>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={onOpenManualImap}>
          <span>{t("onboarding.pickerEnterpriseManualBtn")}</span>
          <Icon name="arrowRight" size={13} />
        </Button>
      </div>
    </div>
  );
}
