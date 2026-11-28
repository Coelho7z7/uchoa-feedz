// Searches ignore accents and case, so "joao" finds "João".
export function normalizeForSearch(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
}
