import { createClient } from "@/lib/supabase/server";
import { getTeamMembers, type TeamMember } from "@/lib/team";

export type AnnouncementReaders = {
  confirmed: { teamMember: TeamMember; confirmedAt: string }[];
  // People who have signed in, still have access, aren't the author and haven't confirmed yet.
  pending: TeamMember[];
};

export async function getAnnouncementReaders(postId: string, authorId: string): Promise<AnnouncementReaders> {
  const supabase = await createClient();
  const [teamMembers, readsResult] = await Promise.all([
    getTeamMembers(),
    supabase
      .from("announcement_reads")
      .select("user_id, confirmed_at")
      .eq("post_id", postId)
      .order("confirmed_at", { ascending: false })
      .overrideTypes<{ user_id: string; confirmed_at: string }[], { merge: false }>(),
  ]);

  if (readsResult.error) {
    throw new Error(`Failed to load who read announcement ${postId}: ${readsResult.error.message}`);
  }

  const teamMembersById = new Map(teamMembers.map((teamMember) => [teamMember.id, teamMember]));
  const confirmedUserIds = new Set(readsResult.data.map((readRow) => readRow.user_id));

  return {
    confirmed: readsResult.data.flatMap((readRow) => {
      const teamMember = teamMembersById.get(readRow.user_id);
      return teamMember ? [{ teamMember, confirmedAt: readRow.confirmed_at }] : [];
    }),
    pending: teamMembers.filter(
      (teamMember) =>
        teamMember.has_signed_in &&
        !teamMember.deactivated_at &&
        teamMember.id !== authorId &&
        !confirmedUserIds.has(teamMember.id),
    ),
  };
}
