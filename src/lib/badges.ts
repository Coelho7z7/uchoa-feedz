import { getCompanyToday } from "@/lib/company-calendar";
import { getMonthlyDepartmentRanking } from "@/lib/department-ranking";
import type { DepartmentTeam } from "@/lib/department-team";
import type { Department } from "@/lib/departments";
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
  | `value_${PraiseValue}`
  | "team_highlight"
  | "team_recognized"
  | "team_inspiring"
  | "team_generous"
  | "team_united"
  | "team_active";

type BadgeStats = {
  isMonthLeader: boolean;
  praiseReceivedCount: number;
  praiseReceivedByValue: Record<PraiseValue, number>;
  praiseSentCount: number;
  postCount: number;
  daysAtCompany: number | null;
  yearsAtCompany: number;
};

type TeamBadgeStats = {
  isMonthLeader: boolean;
  praiseReceivedCount: number;
  praiseSentCount: number;
  praiseWithinTeamCount: number;
  postCount: number;
};

type BadgeDetails = {
  id: BadgeId;
  category: BadgeCategory;
  name: string;
  description: string;
  goal: number;
  // Some badges can only be held for a while (being new), so there is nothing to work towards.
  isHiddenUntilEarned?: boolean;
};

type BadgeDefinition<Stats = BadgeStats> = BadgeDetails & {
  measure: (stats: Stats) => number;
};

export type Badge = BadgeDetails & {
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

const TEAM_BADGE_DEFINITIONS: BadgeDefinition<TeamBadgeStats>[] = [
  {
    id: "team_highlight",
    category: "highlight",
    name: "Setor destaque",
    description: "Lidera o ranking de elogios deste mês",
    goal: 1,
    measure: (stats) => (stats.isMonthLeader ? 1 : 0),
  },
  {
    id: "team_recognized",
    category: "recognition",
    name: "Time reconhecido",
    description: "Recebeu 10 elogios",
    goal: 10,
    measure: (stats) => stats.praiseReceivedCount,
  },
  {
    id: "team_inspiring",
    category: "recognition",
    name: "Time inspirador",
    description: "Recebeu 50 elogios",
    goal: 50,
    measure: (stats) => stats.praiseReceivedCount,
  },
  {
    id: "team_generous",
    category: "generosity",
    name: "Time generoso",
    description: "Enviou 25 elogios",
    goal: 25,
    measure: (stats) => stats.praiseSentCount,
  },
  {
    id: "team_united",
    category: "generosity",
    name: "Time unido",
    description: "Trocou 5 elogios entre colegas do setor",
    goal: 5,
    measure: (stats) => stats.praiseWithinTeamCount,
  },
  {
    id: "team_active",
    category: "participation",
    name: "Time participativo",
    description: "Fez 50 publicações no mural",
    goal: 50,
    measure: (stats) => stats.postCount,
  },
];

function evaluateBadges<Stats>(definitions: BadgeDefinition<Stats>[], stats: Stats): Badge[] {
  return definitions.flatMap(({ measure, ...badge }) => {
    const progress = Math.min(measure(stats), badge.goal);
    const isEarned = progress >= badge.goal;
    return badge.isHiddenUntilEarned && !isEarned ? [] : [{ ...badge, progress, isEarned }];
  });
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

  return evaluateBadges(BADGE_DEFINITIONS, stats);
}

export async function getDepartmentBadges(department: Department, team: DepartmentTeam): Promise<Badge[]> {
  const memberIds = team.members.map((member) => member.id);
  if (memberIds.length === 0) {
    return evaluateBadges(TEAM_BADGE_DEFINITIONS, {
      isMonthLeader: false,
      praiseReceivedCount: team.praiseReceivedCount,
      praiseSentCount: 0,
      praiseWithinTeamCount: 0,
      postCount: 0,
    });
  }

  const supabase = await createClient();
  const [praiseSentResult, praiseWithinTeamResult, ranking] = await Promise.all([
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("kind", "praise")
      .in("author_id", memberIds),
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("kind", "praise")
      .in("author_id", memberIds)
      .in("praised_user_id", memberIds),
    getMonthlyDepartmentRanking(),
  ]);

  if (praiseSentResult.error) {
    throw new Error(`Failed to count the praise sent by ${department}: ${praiseSentResult.error.message}`);
  }

  if (praiseWithinTeamResult.error) {
    throw new Error(`Failed to count the praise within ${department}: ${praiseWithinTeamResult.error.message}`);
  }

  return evaluateBadges(TEAM_BADGE_DEFINITIONS, {
    isMonthLeader: ranking[0]?.department === department,
    praiseReceivedCount: team.praiseReceivedCount,
    praiseSentCount: praiseSentResult.count ?? 0,
    praiseWithinTeamCount: praiseWithinTeamResult.count ?? 0,
    postCount: team.postCount,
  });
}

export function countCompletedYears(startDate: string, today: string) {
  const yearDifference = Number(today.slice(0, 4)) - Number(startDate.slice(0, 4));
  const hasReachedAnniversary = today.slice(5) >= startDate.slice(5);
  return Math.max(0, hasReachedAnniversary ? yearDifference : yearDifference - 1);
}
