import { PostComposer, type ComposerMode } from "@/components/feed/post-composer";
import { getCurrentProfile } from "@/lib/auth";
import { getColleagues } from "@/lib/feed";

type CurrentUserComposerProps = {
  modes?: readonly ComposerMode[];
};

export async function CurrentUserComposer({ modes }: CurrentUserComposerProps) {
  const profile = await getCurrentProfile();
  const colleagues = await getColleagues(profile.id);
  return (
    <PostComposer
      currentUserId={profile.id}
      fullName={profile.full_name}
      avatarUrl={profile.avatar_url}
      colleagues={colleagues}
      isAdmin={profile.role === "admin"}
      modes={modes}
    />
  );
}
