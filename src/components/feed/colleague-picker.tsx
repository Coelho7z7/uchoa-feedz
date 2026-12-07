"use client";

import { DepartmentBadge } from "@/components/department-badge";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedAuthor } from "@/lib/feed";

type ColleaguePickerProps = {
  id: string;
  colleagues: FeedAuthor[];
  selectedColleague: FeedAuthor | null;
  onSelectedColleagueChange: (colleague: FeedAuthor | null) => void;
};

export function ColleaguePicker({ id, colleagues, selectedColleague, onSelectedColleagueChange }: ColleaguePickerProps) {
  return (
    <Combobox
      items={colleagues}
      value={selectedColleague}
      onValueChange={onSelectedColleagueChange}
      itemToStringLabel={(colleague: FeedAuthor) => colleague.full_name}
      isItemEqualToValue={(colleague: FeedAuthor, selected: FeedAuthor) => colleague.id === selected.id}
    >
      <ComboboxInput id={id} placeholder="Buscar colega pelo nome" className="h-10 w-full pointer-coarse:h-11" />
      <ComboboxContent>
        <ComboboxEmpty>Nenhum colega encontrado.</ComboboxEmpty>
        <ComboboxList>
          {(colleague: FeedAuthor) => (
            <ComboboxItem key={colleague.id} value={colleague} className="gap-2.5 py-1.5">
              <UserAvatar fullName={colleague.full_name} avatarUrl={colleague.avatar_url} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{colleague.full_name}</span>
                {colleague.job_title && (
                  <span className="block truncate text-xs text-muted-foreground">{colleague.job_title}</span>
                )}
              </span>
              <DepartmentBadge department={colleague.department} />
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
