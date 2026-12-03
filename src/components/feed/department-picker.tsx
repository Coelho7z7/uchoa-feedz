"use client";

import { DEPARTMENT_STYLES } from "@/components/department-badge";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { getDepartmentLabel, type Department } from "@/lib/departments";
import { cn } from "@/lib/utils";

type DepartmentPickerProps = {
  id: string;
  departments: Department[];
  selectedDepartment: Department | null;
  onSelectedDepartmentChange: (department: Department | null) => void;
};

export function DepartmentPicker({
  id,
  departments,
  selectedDepartment,
  onSelectedDepartmentChange,
}: DepartmentPickerProps) {
  return (
    <Combobox
      items={departments}
      value={selectedDepartment}
      onValueChange={onSelectedDepartmentChange}
      itemToStringLabel={(department: Department) => getDepartmentLabel(department)}
    >
      <ComboboxInput id={id} placeholder="Buscar setor pelo nome" className="h-10 w-full pointer-coarse:h-11" />
      <ComboboxContent>
        <ComboboxEmpty>Nenhum setor encontrado.</ComboboxEmpty>
        <ComboboxList>
          {(department: Department) => {
            const { icon: DepartmentIcon, badgeClassName } = DEPARTMENT_STYLES[department];
            return (
              <ComboboxItem key={department} value={department} className="gap-2.5 py-1.5">
                <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", badgeClassName)}>
                  <DepartmentIcon aria-hidden className="size-4" />
                </span>
                <span className="truncate font-medium">{getDepartmentLabel(department)}</span>
              </ComboboxItem>
            );
          }}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
