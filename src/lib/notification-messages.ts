import type { NotificationKind } from "@/lib/notifications";

export const NOTIFICATION_MESSAGES: Record<NotificationKind, string> = {
  praise: "te elogiou",
  department_praise: "elogiou o seu setor",
  comment: "comentou na sua publicação",
  reaction: "reagiu à sua publicação",
  feedback: "te enviou um feedback privado",
  feedback_reply: "respondeu a um feedback privado",
  mention: "mencionou você",
  announcement_reminder: "pediu para você confirmar a leitura de um comunicado",
};
