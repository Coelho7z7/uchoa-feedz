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
  deactivated_at: string | null;
};

export async function getTeamMembers(): Promise<TeamMember[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_people_for_admin");

  if (error) {
    throw new Error(`Failed to load team members: ${error.message}`);
  }

  const teamMembers = (data ?? []) as TeamMember[];
  return teamMembers;
}
