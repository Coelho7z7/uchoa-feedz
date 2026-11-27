import { AUTHOR_COLUMNS, type FeedAuthor } from "@/lib/feed";
import { PRAISE_VALUES, type PraiseValue } from "@/lib/praise";
import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Birthday = {
  month: number;
  day: number;
};

export type PersonProfile = FeedAuthor & {
  email: string;
  hireDate: string | null;
  birthday: Birthday | null;
};

type PersonRow = FeedAuthor & {
  email: string;
  hire_date: string | null;
};

export type BirthdayRow = {
  profile_id: string;
  birth_month: number;
  birth_day: number;
};

export function isPersonId(value: string) {
  return UUID_PATTERN.test(value);
}

export async function getPeople(): Promise<FeedAuthor[]> {
  const supabase = await createClient();
  const { data: people, error } = await supabase
    .from("profiles")
    .select(AUTHOR_COLUMNS)
    .order("full_name")
    .overrideTypes<FeedAuthor[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load people: ${error.message}`);
  }

  return people;
}

export async function getPersonProfile(personId: string): Promise<PersonProfile | null> {
  const supabase = await createClient();
  const [personResult, birthdayResult] = await Promise.all([
    supabase.from("profiles").select(`${AUTHOR_COLUMNS}, email, hire_date`).eq("id", personId).maybeSingle<PersonRow>(),
    supabase.rpc("get_birthdays").eq("profile_id", personId).maybeSingle<BirthdayRow>(),
  ]);

  if (personResult.error) {
    throw new Error(`Failed to load profile ${personId}: ${personResult.error.message}`);
  }

  if (birthdayResult.error) {
    throw new Error(`Failed to load the birthday of profile ${personId}: ${birthdayResult.error.message}`);
  }

  if (!personResult.data) {
    return null;
  }

  const { hire_date: hireDate, ...person } = personResult.data;
  const birthdayRow = birthdayResult.data;
  return {
    ...person,
    hireDate,
    birthday: birthdayRow ? { month: birthdayRow.birth_month, day: birthdayRow.birth_day } : null,
  };
}

export async function getReceivedPraiseCounts(personId: string): Promise<Record<PraiseValue, number>> {
  const supabase = await createClient();
  const { data: praiseRows, error } = await supabase
    .from("posts")
    .select("praise_value")
    .eq("kind", "praise")
    .eq("praised_user_id", personId)
    .overrideTypes<{ praise_value: PraiseValue }[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to count the praise received by ${personId}: ${error.message}`);
  }

  const praiseCounts = Object.fromEntries(PRAISE_VALUES.map(({ value }) => [value, 0])) as Record<PraiseValue, number>;
  for (const { praise_value: praiseValue } of praiseRows) {
    praiseCounts[praiseValue] += 1;
  }

  return praiseCounts;
}
