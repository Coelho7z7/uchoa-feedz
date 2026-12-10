import { describe, expect, it } from "vitest";
import { saveMoodCheckin } from "@/app/mood/actions";
import { actAs, createTestPerson, localAdminClient, type TestPerson } from "@/test/local-supabase";

async function moodCheckinsOf(person: TestPerson) {
  const { data: checkins } = await localAdminClient.from("mood_checkins").select("mood").eq("user_id", person.id);
  return checkins!.map((checkin) => checkin.mood);
}

describe("saveMoodCheckin", () => {
  it("records today's mood for the person who answered", async () => {
    const person = await createTestPerson();

    actAs(person);
    expect(await saveMoodCheckin(4)).toBeNull();

    expect(await moodCheckinsOf(person)).toEqual([4]);
  });

  it("replaces the first answer of the day instead of adding a second one", async () => {
    const person = await createTestPerson();

    actAs(person);
    expect(await saveMoodCheckin(2)).toBeNull();
    expect(await saveMoodCheckin(5)).toBeNull();

    expect(await moodCheckinsOf(person)).toEqual([5]);
  });

  it.each([0, 6, 2.5, Number.NaN])("refuses the mood %s", async (mood) => {
    const person = await createTestPerson();

    actAs(person);
    expect(await saveMoodCheckin(mood)).toEqual({ errorMessage: "Escolha como você está hoje." });

    expect(await moodCheckinsOf(person)).toEqual([]);
  });
});
