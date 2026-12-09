import type { Department } from "@/lib/departments";
import { AUTHOR_COLUMNS, buildTeamPraiseFilter, type FeedAuthor } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";

export type DepartmentTeam = {
  members: FeedAuthor[];
  praiseReceivedCount: number;
  postCount: number;
};

export async function getDepartmentTeam(department: Department): Promise<DepartmentTeam> {
  const supabase = await createClient();
  const { data: members, error } = await supabase
    .from("profiles")
    .select(AUTHOR_COLUMNS)
    .eq("department", department)
    .is("deactivated_at", null)
    .order("full_name")
    .overrideTypes<FeedAuthor[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load the members of ${department}: ${error.message}`);
  }

  const memberIds = members.map((member) => member.id);
  const [praiseResult, postResult] = await Promise.all([
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("kind", "praise")
      .or(buildTeamPraiseFilter(department, memberIds)),
    memberIds.length > 0
      ? supabase.from("posts").select("id", { count: "exact", head: true }).in("author_id", memberIds)
      : { count: 0, error: null },
  ]);

  if (praiseResult.error) {
    throw new Error(`Failed to count the praise received by ${department}: ${praiseResult.error.message}`);
  }

  if (postResult.error) {
    throw new Error(`Failed to count the posts by ${department}: ${postResult.error.message}`);
  }

  return { members, praiseReceivedCount: praiseResult.count ?? 0, postCount: postResult.count ?? 0 };
}
