import { describe, expect, it } from "vitest";
import { updateAvatar } from "@/app/people/actions";
import { AVATARS_BUCKET } from "@/lib/avatars";
import { actAs, createTestPerson, localAdminClient, type TestPerson } from "@/test/local-supabase";

const SAVE_FAILED_MESSAGE = { errorMessage: "Não foi possível salvar a foto. Tente novamente." };

async function uploadAvatarAs(person: TestPerson) {
  const avatarPath = `${person.id}/${crypto.randomUUID()}.png`;
  const { error } = await person.client.storage
    .from(AVATARS_BUCKET)
    .upload(avatarPath, new Uint8Array([0x89, 0x50, 0x4e, 0x47]), { contentType: "image/png" });
  if (error) {
    throw new Error(`Could not upload the test avatar: ${error.message}`);
  }
  return avatarPath;
}

async function avatarUrlOf(person: TestPerson) {
  const { data: profile } = await localAdminClient.from("profiles").select("avatar_url").eq("id", person.id).single();
  return profile!.avatar_url;
}

async function avatarFilesOf(person: TestPerson) {
  const { data: files } = await localAdminClient.storage.from(AVATARS_BUCKET).list(person.id);
  return files!.map((file) => `${person.id}/${file.name}`);
}

describe("updateAvatar", () => {
  it("saves the uploaded photo and removes the previous one", async () => {
    const person = await createTestPerson();
    const firstAvatarPath = await uploadAvatarAs(person);
    const secondAvatarPath = await uploadAvatarAs(person);

    actAs(person);
    expect(await updateAvatar(firstAvatarPath)).toBeNull();
    expect(await avatarUrlOf(person)).toMatch(new RegExp(`/object/public/${AVATARS_BUCKET}/${firstAvatarPath}$`));

    expect(await updateAvatar(secondAvatarPath)).toBeNull();
    expect(await avatarUrlOf(person)).toMatch(new RegExp(`/object/public/${AVATARS_BUCKET}/${secondAvatarPath}$`));
    expect(await avatarFilesOf(person)).toEqual([secondAvatarPath]);
  });

  it("refuses a photo from someone else's folder", async () => {
    const owner = await createTestPerson();
    const ownersAvatarPath = await uploadAvatarAs(owner);
    const otherPerson = await createTestPerson();

    actAs(otherPerson);
    expect(await updateAvatar(ownersAvatarPath)).toEqual(SAVE_FAILED_MESSAGE);

    expect(await avatarUrlOf(otherPerson)).toBeNull();
    expect(await avatarFilesOf(owner)).toEqual([ownersAvatarPath]);
  });

  it("asks to sign in again when the session is gone", async () => {
    const person = await createTestPerson();
    const avatarPath = await uploadAvatarAs(person);
    await person.client.auth.signOut({ scope: "local" });

    actAs(person);
    expect(await updateAvatar(avatarPath)).toEqual({
      errorMessage: "Sua sessão expirou. Entre de novo para trocar a foto.",
    });
  });
});
