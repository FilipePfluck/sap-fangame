import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// The name the player chose, or null if they still have to choose one. Read from
// the database because the session keeps the name from when they logged in.
export async function getChosenName(userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, nameKey: true } });
  return user?.nameKey ? user.name : null;
}

// For pages and actions that need a player who is ready to play: sends everyone
// else to log in or choose a name. Returns the player's ID.
export async function requireNamedPlayer(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!(await getChosenName(session.user.id))) redirect("/name");
  return session.user.id;
}
