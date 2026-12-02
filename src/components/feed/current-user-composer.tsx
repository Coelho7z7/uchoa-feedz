import { PostComposer } from "@/components/feed/post-composer";
import { getCurrentProfile, getCurrentUserId } from "@/lib/auth";
import { getCompanyGreeting } from "@/lib/company-calendar";
import { DEPARTMENTS } from "@/lib/departments";
import { getColleagues } from "@/lib/feed";

type CurrentUserComposerProps = {
  searchParams: PageProps<"/">["searchParams"];
};

export async function CurrentUserComposer({ searchParams }: CurrentUserComposerProps) {
  const [profile, colleagues, { congratulate: congratulatedId, compose }] = await Promise.all([
    getCurrentProfile(),
    getColleagues(await getCurrentUserId()),
    searchParams,
  ]);
  // Only staffed departments can be praised, and never your own (the database refuses it too).
  const praisableDepartments = DEPARTMENTS.flatMap(({ value }) =>
    value !== profile.department && colleagues.some((colleague) => colleague.department === value) ? [value] : [],
  );
  const congratulatedColleague = colleagues.find((colleague) => colleague.id === congratulatedId) ?? null;
  const isComposeRequested = compose !== undefined;

  return (
    <PostComposer
      // A new person to congratulate opens a fresh composer with the message already started.
      key={congratulatedColleague?.id}
      currentUserId={profile.id}
      fullName={profile.full_name}
      avatarUrl={profile.avatar_url}
      colleagues={colleagues}
      departments={praisableDepartments}
      isAdmin={profile.role === "admin"}
      congratulatedColleague={congratulatedColleague}
      isComposeRequested={isComposeRequested}
      greeting={getCompanyGreeting()}
    />
  );
}
