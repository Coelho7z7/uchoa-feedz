import { PostComposer } from "@/components/feed/post-composer";
import { getCurrentProfile, getCurrentUserId } from "@/lib/auth";
import { getCompanyGreeting } from "@/lib/company-calendar";
import { DEPARTMENTS } from "@/lib/departments";
import { getColleagues } from "@/lib/feed";

type CurrentUserComposerProps = {
  searchParams: PageProps<"/">["searchParams"];
};

export async function CurrentUserComposer({ searchParams }: CurrentUserComposerProps) {
  const [profile, colleagues, { congratulate: congratulatedId, welcome: welcomedId, praise: praisedId }] = await Promise.all([
    getCurrentProfile(),
    getColleagues(await getCurrentUserId()),
    searchParams,
  ]);
  // Only staffed departments can be praised, and never your own (the database refuses it too).
  const praisableDepartments = DEPARTMENTS.flatMap(({ value }) =>
    value !== profile.department && colleagues.some((colleague) => colleague.department === value) ? [value] : [],
  );
  const praisedColleague = colleagues.find((colleague) => colleague.id === praisedId) ?? null;
  // A praise is its own kind of post, so a praise link wins over a greeting link instead of mixing both.
  const congratulatedColleague = praisedColleague
    ? null
    : (colleagues.find((colleague) => colleague.id === congratulatedId) ?? null);
  const welcomedColleague = praisedColleague ? null : (colleagues.find((colleague) => colleague.id === welcomedId) ?? null);
  const greetedColleague = congratulatedColleague ?? welcomedColleague;
  const greetingMessage = congratulatedColleague
    ? `Parabéns, @${congratulatedColleague.full_name}! 🎉 `
    : welcomedColleague
      ? `Boas-vindas à equipe, @${welcomedColleague.full_name}! 👋 `
      : "";

  return (
    <PostComposer
      currentUserId={profile.id}
      fullName={profile.full_name}
      avatarUrl={profile.avatar_url}
      colleagues={colleagues}
      departments={praisableDepartments}
      isAdmin={profile.role === "admin"}
      greetedColleague={greetedColleague}
      greetingMessage={greetingMessage}
      initialPraisedColleague={praisedColleague}
      greeting={getCompanyGreeting()}
    />
  );
}
