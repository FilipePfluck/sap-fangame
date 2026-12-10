import { deleteOldBattles } from "@/lib/game/old-battles";

// Run nightly by Vercel Cron (see vercel.json), which sends
// `Authorization: Bearer $CRON_SECRET`. Without CRON_SECRET set, nobody can run it.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const deleted = await deleteOldBattles();
  return Response.json({ deleted });
}
