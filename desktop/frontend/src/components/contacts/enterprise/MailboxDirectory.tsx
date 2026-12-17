import { useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { useApp } from "../../../state/AppContext";
import { DirectoryToolbar } from "./DirectoryToolbar";
import { Button } from "../../ui/button";
import { DepartmentTree } from "./DepartmentTree";
import { departmentTree, matchingMembers } from "./departments";
import { DirectoryMembers } from "./DirectoryMembers";
import type { DirectoryProps } from "./EnterpriseDirectoryModal";
import { alreadyIncluded } from "./recipients";
import { RecipientTargets } from "./RecipientTargets";
import {
  appendAddresses,
  selectedPeople,
  usedAddresses,
  type Selection,
} from "./selection";
import { useDirectory } from "./useDirectory";

export function MailboxDirectory({
  accountId,
  draftId,
  field = "to",
  close,
}: DirectoryProps & { accountId: string; close: () => void }) {
  const { t } = useI18n();
  const { workspace, composeStore, toastStore } = useApp();
  const { directory, busy, error, refresh } = useDirectory(accountId);
  const [destination, setDestination] = useState(field);
  const [selection, setSelection] = useState<Selection>(new Map());
  const [opening, setOpening] = useState(false);
  const [query, setQuery] = useState("");
  const [department, choose] = useState("");
  const draft = draftId ? composeStore.draft : null;
  const members = useMemo(() => directory?.members ?? [], [directory]);
  const tree = useMemo(() => departmentTree(members), [members]);
  const filtered = useMemo(
    () => matchingMembers(members, department, query),
    [members, department, query],
  );
  const { people, included } = useMemo(
    () => selectedPeople(members, selection, draft),
    [members, selection, draft],
  );
  const used = usedAddresses(draft);
  const remove = (address: string) => {
    const next = new Map(included);
    next.delete(address);
    setSelection(next);
  };
  const add = async () => {
    if (!included.size || opening) return;
    if (draftId) {
      composeStore.setDraft((prev) => {
        if (!prev || prev.id !== draftId || prev.accountId !== accountId)
          return prev;
        const addresses = appendAddresses(members, included, prev);
        return {
          ...prev,
          ...addresses,
          showCcBcc:
            prev.showCcBcc || !!(addresses.cc.length || addresses.bcc.length),
        };
      });
    } else {
      setOpening(true);
      const result = await composeStore.openPrefilledCompose({
        accountId,
        ...appendAddresses(members, included),
      });
      setOpening(false);
      if (result.status !== "opened") {
        toastStore.pushToast({
          tone: "danger",
          title: t("enterprise.writeFailed"),
        });
        return;
      }
      workspace.setScreen("mail");
    }
    close();
  };
  return (
    <>
      <DirectoryToolbar
        query={query}
        setQuery={setQuery}
        busy={busy}
        error={error}
        updatedAt={directory?.updatedAt}
        refresh={refresh}
        onEnter={() => {
          const person = filtered.find(
            (member) =>
              !member.blocked &&
              !included.has(member.email) &&
              !alreadyIncluded(member, used),
          );
          if (person) {
            setSelection(new Map(included).set(person.email, destination));
            setQuery("");
          }
        }}
      />
      <div className="ed-grid">
        <DepartmentTree
          tree={tree}
          total={members.length}
          value={department}
          choose={choose}
        />
        <DirectoryMembers
          key={JSON.stringify([department, query])}
          members={filtered}
          used={used}
          selected={included}
          target={destination}
          change={setSelection}
          empty={
            members.length
              ? t("contacts.noMatches")
              : busy
                ? ""
                : t("enterprise.empty")
          }
        />
        <RecipientTargets
          people={people}
          draft={draft}
          active={destination}
          activate={setDestination}
          remove={remove}
        />
      </div>
      <div className="ed-footer">
        <span aria-live="polite">
          {t("enterprise.selected", { count: included.size })}
        </span>
        {!!included.size && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelection(new Map())}
          >
            {t("enterprise.clear")}
          </Button>
        )}
        <Button variant="secondary" onClick={close}>
          {t("common.cancel")}
        </Button>
        <Button disabled={!included.size || opening} onClick={() => void add()}>
          {t(draftId ? "enterprise.add" : "enterprise.newDraft")}
        </Button>
      </div>
    </>
  );
}
