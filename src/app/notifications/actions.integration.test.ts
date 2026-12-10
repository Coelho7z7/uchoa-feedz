import { describe, expect, it } from "vitest";
import { sendFeedback } from "@/app/feedback/actions";
import { markNotificationsAsRead } from "@/app/notifications/actions";
import { actAs, createTestPerson, localAdminClient, type TestPerson } from "@/test/local-supabase";

async function unreadNotificationCountOf(person: TestPerson) {
  const { count } = await localAdminClient
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", person.id)
    .is("read_at", null);
  return count;
}

describe("markNotificationsAsRead", () => {
  it("marks only the viewer's own notifications as read", async () => {
    const sender = await createTestPerson();
    const viewer = await createTestPerson();
    const colleague = await createTestPerson();

    actAs(sender);
    expect(await sendFeedback(viewer.id, "recognition", "Obrigado pela ajuda.")).toBeNull();
    expect(await sendFeedback(colleague.id, "recognition", "Obrigado pela ajuda.")).toBeNull();
    expect(await unreadNotificationCountOf(viewer)).toBe(1);

    actAs(viewer);
    expect(await markNotificationsAsRead()).toBeNull();

    expect(await unreadNotificationCountOf(viewer)).toBe(0);
    expect(await unreadNotificationCountOf(colleague)).toBe(1);
  });

  it("succeeds when there is nothing to mark", async () => {
    actAs(await createTestPerson());
    expect(await markNotificationsAsRead()).toBeNull();
  });
});
