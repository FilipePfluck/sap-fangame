import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import NameForm from "./NameForm";

// Where players without a name, or whose name an older account has, choose one.
export default async function NamePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, nameKey: true },
  });
  if (user?.nameKey) redirect("/packs");

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 dark:bg-black px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-1">Choose a name</h1>
        <p className="text-sm text-zinc-500 text-center mb-6">
          You need a name no other player has. Opponents will see it.
        </p>
        <NameForm savedName={user?.name ?? ""} />
      </div>
    </div>
  );
}
