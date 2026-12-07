import type { Database as GeneratedDatabase } from "@/lib/supabase/database.types";

type PublicSchema = GeneratedDatabase["public"];
type UpdateProfileAsAdmin = PublicSchema["Functions"]["update_profile_as_admin"];

// Postgres doesn't record which function arguments accept null, so the generated types require every one.
// HR may leave job title, department and dates blank, so update_profile_as_admin takes nulls.
export type Database = Omit<GeneratedDatabase, "public"> & {
  public: Omit<PublicSchema, "Functions"> & {
    Functions: Omit<PublicSchema["Functions"], "update_profile_as_admin"> & {
      update_profile_as_admin: Omit<UpdateProfileAsAdmin, "Args"> & {
        Args: { [Argument in keyof UpdateProfileAsAdmin["Args"]]: UpdateProfileAsAdmin["Args"][Argument] | null };
      };
    };
  };
};
