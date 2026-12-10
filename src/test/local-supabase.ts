import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Department } from "@/lib/departments";
import type { Database } from "@/lib/supabase/database";
import { generateTotpCode } from "@/test/totp";

// The default address and keys of every local Supabase (`npx supabase start`). The integration tests never
// read .env.local, so they work whatever it holds.
export const LOCAL_SUPABASE_URL = "http://127.0.0.1:54321";
const LOCAL_PUBLISHABLE_KEY = "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";
export const LOCAL_SECRET_KEY = "sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz";
export const TEST_PERSON_PASSWORD = "uchoa-integration";

const IN_MEMORY_SESSION = { auth: { persistSession: false, autoRefreshToken: false } };

// The secret key bypasses row level security, so tests use it only to set up and check data.
export const localAdminClient = createClient<Database>(LOCAL_SUPABASE_URL, LOCAL_SECRET_KEY, IN_MEMORY_SESSION);

export type TestPerson = {
  id: string;
  fullName: string;
  email: string;
  client: SupabaseClient<Database>;
};

type TestPersonOptions = {
  role?: "member" | "admin";
  department?: Department;
};

const createdPeople: TestPerson[] = [];
let signedInClient: SupabaseClient<Database> | null = null;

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

  const client = createClient<Database>(LOCAL_SUPABASE_URL, LOCAL_PUBLISHABLE_KEY, IN_MEMORY_SESSION);
  const person: TestPerson = { id: createdUser.user.id, fullName, email, client };
  createdPeople.push(person);

  const { error: profileError } = await localAdminClient
    .from("profiles")
    .update({ role, department })
    .eq("id", person.id);
  if (profileError) {
    throw new Error(`Could not set the role and department of ${email}: ${profileError.message}`);
  }

  const { error: signInError } = await person.client.auth.signInWithPassword({ email, password: TEST_PERSON_PASSWORD });
  if (signInError) {
    throw new Error(`Could not sign in as ${email}: ${signInError.message}`);
  }

  if (role === "admin") {
    await passSecondFactor(person);
  }

  return person;
}

// HR powers only work in a session that also passed the authenticator app's code.
async function passSecondFactor(person: TestPerson) {
  const { data: factor, error: enrollError } = await person.client.auth.mfa.enroll({ factorType: "totp" });
  if (enrollError) {
    throw new Error(`Could not add an authenticator app for ${person.email}: ${enrollError.message}`);
  }

  const { error: verifyError } = await person.client.auth.mfa.challengeAndVerify({
    factorId: factor.id,
    code: generateTotpCode(factor.totp.secret),
  });
  if (verifyError) {
    throw new Error(`Could not pass the second factor as ${person.email}: ${verifyError.message}`);
  }
}

// The server actions run as whoever was passed here last.
export function actAs(person: TestPerson) {
  signedInClient = person.client;
}

export function getSignedInClient() {
  if (!signedInClient) {
    throw new Error("Call actAs before running a server action");
  }
  return signedInClient;
}

// Deleting the account deletes everything the person created, since every table cascades from profiles.
export async function deleteUser(userId: string) {
  const { error } = await localAdminClient.auth.admin.deleteUser(userId);
  if (error) {
    throw new Error(`Could not delete the test user ${userId}: ${error.message}`);
  }
}

export async function deleteCreatedTestPeople() {
  for (const person of createdPeople.splice(0)) {
    await deleteUser(person.id);
  }
  signedInClient = null;
}
