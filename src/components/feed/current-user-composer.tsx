import { PostComposer } from "@/components/feed/post-composer";
import { getCurrentProfile } from "@/lib/auth";
import { DEPARTMENTS } from "@/lib/departments";
import { getColleagues } from "@/lib/feed";

export async function CurrentUserComposer() {
  const profile = await getCurrentProfile();
  const colleagues = await getColleagues(profile.id);
  // Only staffed departments can be praised, and never your own (the database refuses it too).
  const praisableDepartments = DEPARTMENTS.flatMap(({ value }) =>
    value !== profile.department && colleagues.some((colleague) => colleague.department === value) ? [value] : [],
  );
  return (
    <PostComposer
      currentUserId={profile.id}
      fullName={profile.full_name}
      avatarUrl={profile.avatar_url}
      colleagues={colleagues}
      departments={praisableDepartments}
      isAdmin={profile.role === "admin"}
    />
  );
}
