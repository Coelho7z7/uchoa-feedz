import { afterAll, vi } from "vitest";
import { deleteCreatedTestPeople, getSignedInClient, LOCAL_SECRET_KEY, LOCAL_SUPABASE_URL } from "@/test/local-supabase";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => getSignedInClient() }));

// The admin client used for HR invites reads these.
vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", LOCAL_SUPABASE_URL);
vi.stubEnv("SUPABASE_SECRET_KEY", LOCAL_SECRET_KEY);

afterAll(deleteCreatedTestPeople);
