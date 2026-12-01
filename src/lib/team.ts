import type { Profile } from "@/lib/auth";
import type { Department } from "@/lib/departments";
import { createClient } from "@/lib/supabase/server";

export type TeamMember = {
  id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  department: Department | null;
  avatar_url: string | null;
  birth_date: string | null;
  hire_date: string | null;
  role: Profile["role"];
  has_signed_in: boolean;
};

export async function getTeamMembers(): Promise<TeamMember[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_people_for_admin").overrideTypes<TeamMember[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load team members: ${error.message}`);
  }

  const teamMembers: TeamMember[] = data ?? [];
  return teamMembers;
}
