import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Department } from "@/lib/departments";
import type { Database } from "@/lib/supabase/database";

// The default address and keys of every local Supabase (`npx supabase start`). The integration tests never
// read .env.local, which points to production.
const LOCAL_SUPABASE_URL = "http://127.0.0.1:54321";
const LOCAL_PUBLISHABLE_KEY = "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";
const LOCAL_SECRET_KEY = "sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz";
const TEST_PERSON_PASSWORD = "uchoa-integration";

const IN_MEMORY_SESSION = { auth: { persistSession: false, autoRefreshToken: false } };

// The secret key bypasses row level security, so tests use it only to set up and check data.
export const localAdminClient = createClient<Database>(LOCAL_SUPABASE_URL, LOCAL_SECRET_KEY, IN_MEMORY_SESSION);

export type TestPerson = {
  id: string;
  fullName: string;
  client: SupabaseClient<Database>;
};

type TestPersonOptions = {
  role?: "member" | "admin";
  department?: Department;
};

function randomLetters(length: number) {
  return Array.from({ length }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("");
}

// Every test person is new, so the per-minute action limits reached in one test never affect another.
export async function createTestPerson({ role = "member", department = "engineering" }: TestPersonOptions = {}) {
  const nameSuffix = randomLetters(10);
  const fullName = `Teste ${nameSuffix}`;
  const email = `teste.${nameSuffix}@integration.uchoa.local`;

  const { data: createdUser, error: createError } = await localAdminClient.auth.admin.createUser({
    email,
    password: TEST_PERSON_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (createError) {
    throw new Error(`Could not create the test person ${email}: ${createError.message}`);
  }

  const { error: profileError } = await localAdminClient
    .from("profiles")
    .update({ role, department })
    .eq("id", createdUser.user.id);
  if (profileError) {
    throw new Error(`Could not set the role and department of ${email}: ${profileError.message}`);
  }

  const client = createClient<Database>(LOCAL_SUPABASE_URL, LOCAL_PUBLISHABLE_KEY, IN_MEMORY_SESSION);
  const { error: signInError } = await client.auth.signInWithPassword({ email, password: TEST_PERSON_PASSWORD });
  if (signInError) {
    throw new Error(`Could not sign in as ${email}: ${signInError.message}`);
  }

  return { id: createdUser.user.id, fullName, client } satisfies TestPerson;
}

// Deleting the account deletes everything the person created, since every table cascades from profiles.
export async function deleteTestPeople(people: TestPerson[]) {
  for (const person of people) {
    const { error } = await localAdminClient.auth.admin.deleteUser(person.id);
    if (error) {
      throw new Error(`Could not delete the test person ${person.fullName}: ${error.message}`);
    }
  }
}
