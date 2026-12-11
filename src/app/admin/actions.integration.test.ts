import { beforeAll, describe, expect, it } from "vitest";
import { invitePerson, setTeamMemberAccess, updateTeamMember } from "@/app/admin/actions";
import { TAKEN_NAME_MESSAGE } from "@/lib/auth";
import { actAs, createTestPerson, deleteUser, localAdminClient, type TestPerson } from "@/test/local-supabase";

type TeamMemberFields = {
  fullName: string;
  jobTitle?: string;
  department?: string;
  role?: string;
};

function teamMemberForm({ fullName, jobTitle = "", department = "", role = "member" }: TeamMemberFields) {
  const formData = new FormData();
  formData.set("fullName", fullName);
  formData.set("jobTitle", jobTitle);
  formData.set("department", department);
  formData.set("role", role);
  return formData;
}

function inviteForm(email: string, fullName = "") {
  const formData = new FormData();
  formData.set("email", email);
  formData.set("fullName", fullName);
  return formData;
}

async function readAccessOf(person: TestPerson) {
  const { data: profile } = await localAdminClient
    .from("profiles")
    .select("deactivated_at")
    .eq("id", person.id)
    .single();
  const { data: account } = await localAdminClient.auth.admin.getUserById(person.id);
  return { isDeactivated: Boolean(profile?.deactivated_at), isBanned: Boolean(account.user?.banned_until) };
}

let member: TestPerson;
let hr: TestPerson;

beforeAll(async () => {
  member = await createTestPerson({ department: "engineering" });
  hr = await createTestPerson({ role: "admin", department: "human_resources" });
});

describe("updateTeamMember", () => {
  it("lets HR change someone's job title, department and permission", async () => {
    actAs(hr);
    const changes = teamMemberForm({
      fullName: member.fullName,
      jobTitle: "Engenheira civil",
      department: "planning",
      role: "admin",
    });
    expect(await updateTeamMember(member.id, null, changes)).toBeNull();

    const { data: profile } = await localAdminClient
      .from("profiles")
      .select("job_title, department, role")
      .eq("id", member.id)
      .single();
    expect(profile).toEqual({ job_title: "Engenheira civil", department: "planning", role: "admin" });
  });

  it("refuses edits from someone outside HR", async () => {
    const outsider = await createTestPerson();

    actAs(outsider);
    expect(await updateTeamMember(hr.id, null, teamMemberForm({ fullName: hr.fullName }))).toEqual({
      errorMessage: "Só o RH pode editar os dados da equipe.",
    });
  });

  it("refuses a department outside the list", async () => {
    actAs(hr);
    expect(
      await updateTeamMember(member.id, null, teamMemberForm({ fullName: member.fullName, department: "kitchen" })),
    ).toEqual({ errorMessage: "Escolha um setor da lista." });
  });

  it("keeps HR from removing their own permission", async () => {
    actAs(hr);
    expect(await updateTeamMember(hr.id, null, teamMemberForm({ fullName: hr.fullName, role: "member" }))).toEqual({
      errorMessage: "Você não pode tirar a sua própria permissão de RH.",
    });
  });

  it("keeps HR from taking a colleague's name for themselves", async () => {
    actAs(hr);
    expect(await updateTeamMember(hr.id, null, teamMemberForm({ fullName: member.fullName, role: "admin" }))).toEqual({
      errorMessage: TAKEN_NAME_MESSAGE,
    });
  });
});

describe("setTeamMemberAccess", () => {
  it("lets HR block someone and then give the access back", async () => {
    const colleague = await createTestPerson();

    actAs(hr);
    expect(await setTeamMemberAccess(colleague.id, false)).toBeNull();
    expect(await readAccessOf(colleague)).toEqual({ isDeactivated: true, isBanned: true });

    expect(await setTeamMemberAccess(colleague.id, true)).toBeNull();
    expect(await readAccessOf(colleague)).toEqual({ isDeactivated: false, isBanned: false });
  });

  it("refuses changes from someone outside HR", async () => {
    const outsider = await createTestPerson();

    actAs(outsider);
    expect(await setTeamMemberAccess(member.id, false)).toEqual({
      errorMessage: "Só o RH pode liberar ou bloquear o acesso.",
    });
    expect(await readAccessOf(member)).toEqual({ isDeactivated: false, isBanned: false });
  });

  it("keeps a blocked person from giving their own access back while their session is still valid", async () => {
    const formerHr = await createTestPerson({ role: "admin", department: "human_resources" });
    actAs(hr);
    await setTeamMemberAccess(formerHr.id, false);

    actAs(formerHr);
    expect(await setTeamMemberAccess(formerHr.id, true)).toEqual({
      errorMessage: "Só o RH pode liberar ou bloquear o acesso.",
    });
    expect(await readAccessOf(formerHr)).toEqual({ isDeactivated: true, isBanned: true });
  });

  it("keeps HR from blocking their own access", async () => {
    actAs(hr);
    expect(await setTeamMemberAccess(hr.id, false)).toEqual({
      errorMessage: "Você não pode bloquear o seu próprio acesso.",
    });
    expect(await readAccessOf(hr)).toEqual({ isDeactivated: false, isBanned: false });
  });
});

describe("invitePerson", () => {
  it("refuses invites from someone outside HR", async () => {
    const outsider = await createTestPerson();

    actAs(outsider);
    expect(await invitePerson(null, inviteForm("novo.colega@integration.uchoa.local"))).toEqual({
      status: "error",
      message: "Só o RH pode convidar pessoas.",
    });
  });

  it("refuses invites from HR whose access was turned off while their session is still valid", async () => {
    const formerHr = await createTestPerson({ role: "admin", department: "human_resources" });
    await localAdminClient.from("profiles").update({ deactivated_at: new Date().toISOString() }).eq("id", formerHr.id);

    actAs(formerHr);
    expect(await invitePerson(null, inviteForm(`ex.rh.${crypto.randomUUID()}@integration.uchoa.local`))).toEqual({
      status: "error",
      message: "Só o RH pode convidar pessoas.",
    });
  });

  it("refuses an e-mail that already has an account", async () => {
    actAs(hr);
    expect(await invitePerson(null, inviteForm(member.email))).toEqual({
      status: "error",
      message: "Já existe uma conta com esse e-mail.",
    });
  });

  it("invites a new person with the name HR typed", async () => {
    const invitedEmail = `convidado.${crypto.randomUUID()}@integration.uchoa.local`;

    actAs(hr);
    expect(await invitePerson(null, inviteForm(invitedEmail, "Maria Convidada"))).toEqual({
      status: "success",
      message: `Convite enviado para ${invitedEmail}.`,
    });

    const { data: invitedProfile } = await localAdminClient
      .from("profiles")
      .select("id, full_name")
      .eq("email", invitedEmail)
      .single();
    expect(invitedProfile?.full_name).toBe("Maria Convidada");

    const { data: auditRecord } = await localAdminClient
      .from("hr_audit_log")
      .select("actor_id, details")
      .eq("action", "person_invited")
      .eq("target_profile_id", invitedProfile!.id)
      .single();
    expect(auditRecord).toEqual({ actor_id: hr.id, details: { email: invitedEmail } });

    await deleteUser(invitedProfile!.id);
  });
});
