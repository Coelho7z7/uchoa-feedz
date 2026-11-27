export const DEPARTMENTS = [
  { value: "board", label: "Diretoria" },
  { value: "engineering", label: "Engenharia" },
  { value: "projects", label: "Projetos" },
  { value: "budgeting", label: "Orçamentos" },
  { value: "planning", label: "Planejamento" },
  { value: "procurement", label: "Suprimentos" },
  { value: "finance", label: "Financeiro" },
  { value: "human_resources", label: "Recursos Humanos" },
  { value: "sales", label: "Comercial" },
  { value: "marketing", label: "Marketing" },
  { value: "legal", label: "Jurídico" },
  { value: "technology", label: "Tecnologia" },
  { value: "administration", label: "Administrativo" },
  { value: "quality_safety", label: "Qualidade e Segurança" },
] as const;

export type Department = (typeof DEPARTMENTS)[number]["value"];

export function isDepartment(value: string): value is Department {
  return DEPARTMENTS.some((department) => department.value === value);
}

export function getDepartmentLabel(department: Department) {
  return DEPARTMENTS.find(({ value }) => value === department)?.label ?? department;
}

export function getDepartmentHref(department: Department) {
  return `/departments/${department}`;
}
