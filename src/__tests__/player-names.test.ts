// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { Prisma } from "@prisma/client";
import { PlayerNameSchema, getNameKey } from "@/lib/names";
import { chooseName, signup } from "@/app/actions/auth";
import { startGame } from "@/app/actions/game";
import PacksPage from "@/app/packs/page";
import PackEditorPage from "@/app/packs/editor/page";
import ArenaPage from "@/app/arena/[gameId]/page";

type User = { id: string; email: string; name: string | null; nameKey: string | null };

// Users and submitted teams in memory, with the database's unique columns.
const db = vi.hoisted(() => ({
  users: [] as User[],
  submittedTeams: [] as { playerId: string; playerName: string }[],
}));

const session = vi.hoisted(() => ({ current: null as { user: { id: string } } | null }));

vi.mock("@/auth", () => ({ auth: async () => session.current, signIn: vi.fn() }));
vi.mock("next-auth", () => ({ AuthError: class extends Error {} }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect ${path}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));
vi.mock("bcryptjs", () => ({ default: { hash: async () => "hash" } }));
vi.mock("@/lib/prisma", () => {
  function checkUnique(data: Partial<User>, self?: User) {
    for (const field of ["email", "nameKey"] as const) {
      if (data[field] && db.users.some((user) => user !== self && user[field] === data[field])) {
        throw new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
          code: "P2002",
          clientVersion: "test",
          meta: { target: [field] },
        });
      }
    }
  }
  const client = {
    user: {
      findUnique: async ({ where }: { where: Partial<User> }) =>
        db.users.find((user) => user.id === where.id || user.email === where.email) ?? null,
      create: async ({ data }: { data: User }) => {
        checkUnique(data);
        db.users.push(data);
      },
      updateMany: async ({ where, data }: { where: Partial<User>; data: Partial<User> }) => {
        const user = db.users.find(({ id, nameKey }) => id === where.id && nameKey === where.nameKey);
        if (!user) return { count: 0 };
        checkUnique(data, user);
        Object.assign(user, data);
        return { count: 1 };
      },
    },
    submittedTeam: {
      updateMany: async ({ where, data }: { where: { playerId: string }; data: { playerName: string } }) => {
        for (const team of db.submittedTeams) if (team.playerId === where.playerId) Object.assign(team, data);
      },
    },
    $transaction: (run: (tx: unknown) => Promise<unknown>) => run(client),
  };
  return { prisma: client };
});

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const signUpAs = (name: string, email = "new@example.com") =>
  signup(undefined, form({ name, email, password: "password" }));
const choose = (name: string) => chooseName(undefined, form({ name }));

beforeEach(() => {
  db.users.length = 0;
  db.users.push(
    { id: "tuffy", email: "tuffy@example.com", name: "Tuffy", nameKey: "tuffy" },
    { id: "nameless", email: "nameless@example.com", name: null, nameKey: null }
  );
  db.submittedTeams.length = 0;
  session.current = { user: { id: "nameless" } };
});

describe("name rules", () => {
  it.each([
    { case: "nothing", name: "" },
    { case: "only spaces", name: "     " },
    { case: "one character", name: " a " },
    { case: "21 characters", name: "a".repeat(21) },
    { case: "an email", name: "ann@example.com" },
    { case: "a reserved name", name: "ANONYMOUS" },
  ])("refuse $case", ({ name }) => {
    expect(PlayerNameSchema.safeParse(name).success).toBe(false);
  });

  it.each(["Al", "a".repeat(20), "Ann @ home"])("allow %s", (name) => {
    expect(PlayerNameSchema.parse(name)).toBe(name);
  });

  it("trim names and collapse repeated spaces", () => {
    expect(PlayerNameSchema.parse("  Big   Ann ")).toBe("Big Ann");
  });

  it("treat names that differ only in capitals as the same", () => {
    expect(getNameKey("TuFFy")).toBe(getNameKey("tuffy"));
  });
});

describe("signup", () => {
  it("saves the name", async () => {
    await expect(signUpAs(" Ann ")).rejects.toThrow("redirect /login?registered=true");
    expect(db.users.at(-1)).toMatchObject({ name: "Ann", nameKey: "ann" });
  });

  it.each(["Tuffy", "tUFFY", " tuffy "])("refuses %j when Tuffy is taken", async (name) => {
    expect(await signUpAs(name)).toEqual({ errors: { name: ["That name is taken."] } });
    expect(db.users).toHaveLength(2);
  });
});

describe("chooseName", () => {
  it("saves the name and goes to the pack menu", async () => {
    await expect(choose("Ann")).rejects.toThrow("redirect /packs");
    expect(db.users[1]).toMatchObject({ name: "Ann", nameKey: "ann" });
  });

  it("renames only the player's own submitted teams", async () => {
    db.submittedTeams.push(
      { playerId: "nameless", playerName: "Anonymous" },
      { playerId: "other", playerName: "Anonymous" }
    );
    await expect(choose("Ann")).rejects.toThrow("redirect");
    expect(db.submittedTeams.map((team) => team.playerName)).toEqual(["Ann", "Anonymous"]);
  });

  it("refuses a taken name", async () => {
    expect(await choose("TUFFY")).toEqual({ errors: { name: ["That name is taken."] } });
    expect(db.users[1].nameKey).toBeNull();
  });

  it("doesn't rename a player who has a name", async () => {
    session.current = { user: { id: "tuffy" } };
    await expect(choose("Ann")).rejects.toThrow("redirect /packs");
    expect(db.users[0].name).toBe("Tuffy");
  });
});

describe("a player who hasn't chosen a name", () => {
  it.each([
    { place: "the pack menu", open: () => PacksPage() },
    { place: "the pack editor", open: () => PackEditorPage() },
    { place: "a game", open: () => ArenaPage({ params: Promise.resolve({ gameId: "game" }) }) },
    { place: "startGame", open: () => startGame() },
  ])("is sent from $place to choose one", async ({ open }) => {
    await expect(open()).rejects.toThrow("redirect /name");
  });
});

describe("the pack menu", () => {
  it("opens for a player with a name", async () => {
    session.current = { user: { id: "tuffy" } };
    await expect(PacksPage()).resolves.toBeDefined();
  });

  it("sends logged-out players to log in", async () => {
    session.current = null;
    await expect(PacksPage()).rejects.toThrow("redirect /login");
  });
});
