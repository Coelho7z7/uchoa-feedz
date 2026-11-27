import { PostComposer } from "@/components/feed/post-composer";
import { getCurrentProfile } from "@/lib/auth";
import { getColleagues } from "@/lib/feed";

export async function CurrentUserComposer() {
  const profile = await getCurrentProfile();
  const colleagues = await getColleagues(profile.id);
  return (
    <PostComposer
      currentUserId={profile.id}
      fullName={profile.full_name}
      avatarUrl={profile.avatar_url}
      colleagues={colleagues}
      isAdmin={profile.role === "admin"}
    />
  );
}
