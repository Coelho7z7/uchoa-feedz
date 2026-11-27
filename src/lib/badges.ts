import { getCompanyToday } from "@/lib/company-calendar";
import { PRAISE_VALUES, type PraiseValue } from "@/lib/praise";
import { getMonthlyPraiseRanking } from "@/lib/praise-ranking";
import { createClient } from "@/lib/supabase/server";

const NEWCOMER_PERIOD_IN_DAYS = 90;
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const VALUE_BADGE_GOAL = 3;

export type BadgeCategory = "highlight" | "recognition" | "generosity" | "participation" | "tenure" | "value";

export type BadgeId =
  | "month_highlight"
  | "recognized"
  | "inspiration"
  | "first_praise"
  | "helping_hand"
  | "active_voice"
  | "newcomer"
  | "veteran"
  | "pillar"
  | `value_${PraiseValue}`;

type BadgeStats = {
  isMonthLeader: boolean;
  praiseReceivedCount: number;
  praiseReceivedByValue: Record<PraiseValue, number>;
  praiseSentCount: number;
  postCount: number;
  daysAtCompany: number | null;
  yearsAtCompany: number;
};

type BadgeDefinition = {
  id: BadgeId;
  category: BadgeCategory;
  name: string;
  description: string;
  goal: number;
  // Some badges can only be held for a while (being new), so there is nothing to work towards.
  isHiddenUntilEarned?: boolean;
  measure: (stats: BadgeStats) => number;
};

export type Badge = Omit<BadgeDefinition, "measure"> & {
  progress: number;
  isEarned: boolean;
};

const VALUE_BADGE_NAMES: Record<PraiseValue, string> = {
  teamwork: "Espírito de equipe",
  commitment: "Palavra de ouro",
  quality: "Padrão Uchôa",
  safety: "Guardião da segurança",
  innovation: "Mente inovadora",
  attitude: "Atitude de dono",
};

const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "month_highlight",
    category: "highlight",
    name: "Destaque do mês",
    description: "É a pessoa mais elogiada deste mês",
    goal: 1,
    measure: (stats) => (stats.isMonthLeader ? 1 : 0),
  },
  {
    id: "recognized",
    category: "recognition",
    name: "Reconhecido",
    description: "Recebeu 5 elogios",
    goal: 5,
    measure: (stats) => stats.praiseReceivedCount,
  },
  {
    id: "inspiration",
    category: "recognition",
    name: "Inspiração",
    description: "Recebeu 20 elogios",
    goal: 20,
    measure: (stats) => stats.praiseReceivedCount,
  },
  {
    id: "first_praise",
    category: "generosity",
    name: "Primeiro elogio",
    description: "Elogiou um colega pela primeira vez",
    goal: 1,
    measure: (stats) => stats.praiseSentCount,
  },
  {
    id: "helping_hand",
    category: "generosity",
    name: "Mão amiga",
    description: "Enviou 10 elogios",
    goal: 10,
    measure: (stats) => stats.praiseSentCount,
  },
  {
    id: "active_voice",
    category: "participation",
    name: "Voz ativa",
    description: "Fez 10 publicações no mural",
    goal: 10,
    measure: (stats) => stats.postCount,
  },
  {
    id: "newcomer",
    category: "tenure",
    name: "Recém-chegado",
    description: `Entrou na Uchôa nos últimos ${NEWCOMER_PERIOD_IN_DAYS} dias`,
    goal: 1,
    isHiddenUntilEarned: true,
    measure: (stats) =>
      stats.daysAtCompany !== null && stats.daysAtCompany >= 0 && stats.daysAtCompany < NEWCOMER_PERIOD_IN_DAYS ? 1 : 0,
  },
  {
    id: "veteran",
    category: "tenure",
    name: "Veterano",
    description: "Completou 5 anos de Uchôa",
    goal: 5,
    measure: (stats) => stats.yearsAtCompany,
  },
  {
    id: "pillar",
    category: "tenure",
    name: "Pilar da Uchôa",
    description: "Completou 10 anos de Uchôa",
    goal: 10,
    measure: (stats) => stats.yearsAtCompany,
  },
  ...PRAISE_VALUES.map(
    ({ value, label }): BadgeDefinition => ({
      id: `value_${value}`,
      category: "value",
      name: VALUE_BADGE_NAMES[value],
      description: `Recebeu ${VALUE_BADGE_GOAL} elogios de ${label}`,
      goal: VALUE_BADGE_GOAL,
      measure: (stats) => stats.praiseReceivedByValue[value],
    }),
  ),
];

export function getBadgePraiseValue(badgeId: BadgeId): PraiseValue | null {
  return PRAISE_VALUES.find(({ value }) => badgeId === `value_${value}`)?.value ?? null;
}

export async function getPersonBadges(
  personId: string,
  hireDate: string | null,
  praiseReceivedByValue: Record<PraiseValue, number>,
): Promise<Badge[]> {
  const supabase = await createClient();
  const [praiseSentResult, postResult, ranking] = await Promise.all([
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("author_id", personId).eq("kind", "praise"),
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("author_id", personId).eq("kind", "post"),
    getMonthlyPraiseRanking(),
  ]);

  if (praiseSentResult.error) {
    throw new Error(`Failed to count the praise sent by ${personId}: ${praiseSentResult.error.message}`);
  }

  if (postResult.error) {
    throw new Error(`Failed to count the posts by ${personId}: ${postResult.error.message}`);
  }

  const leaderPraiseCount = ranking.entries[0]?.praiseCount ?? 0;
  const today = getCompanyToday();
  const stats: BadgeStats = {
    isMonthLeader: ranking.entries.some(
      ({ recipient, praiseCount }) => recipient.id === personId && praiseCount === leaderPraiseCount,
    ),
    praiseReceivedCount: Object.values(praiseReceivedByValue).reduce((total, praiseCount) => total + praiseCount, 0),
    praiseReceivedByValue,
    praiseSentCount: praiseSentResult.count ?? 0,
    postCount: postResult.count ?? 0,
    daysAtCompany: hireDate ? Math.floor((Date.parse(today) - Date.parse(hireDate)) / DAY_IN_MILLISECONDS) : null,
    yearsAtCompany: hireDate ? countCompletedYears(hireDate, today) : 0,
  };

  return BADGE_DEFINITIONS.flatMap(({ measure, ...badge }) => {
    const progress = Math.min(measure(stats), badge.goal);
    const isEarned = progress >= badge.goal;
    return badge.isHiddenUntilEarned && !isEarned ? [] : [{ ...badge, progress, isEarned }];
  });
}

function countCompletedYears(startDate: string, today: string) {
  const yearDifference = Number(today.slice(0, 4)) - Number(startDate.slice(0, 4));
  const hasReachedAnniversary = today.slice(5) >= startDate.slice(5);
  return Math.max(0, hasReachedAnniversary ? yearDifference : yearDifference - 1);
}
