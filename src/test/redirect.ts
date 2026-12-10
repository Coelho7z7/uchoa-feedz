// Next.js redirects by throwing an error whose digest carries the destination.
export async function redirectDestinationOf(action: Promise<unknown>) {
  try {
    await action;
  } catch (error) {
    const digest = (error as { digest?: string }).digest ?? "";
    if (!digest.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    return digest.split(";")[2];
  }
  throw new Error("Expected the action to redirect");
}
