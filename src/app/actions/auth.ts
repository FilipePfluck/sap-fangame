"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { Prisma } from "@prisma/client";
import { auth, signIn } from "@/auth";
import { PlayerNameSchema, getNameKey } from "@/lib/names";
import { prisma } from "@/lib/prisma";

const SignUpSchema = z.object({
  name: PlayerNameSchema,
  email: z.string().email("Please enter a valid email.").trim(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .trim(),
});

const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email.").trim(),
  password: z.string().min(1, "Password is required.").trim(),
});

const NAME_TAKEN = "That name is taken.";
const EMAIL_TAKEN = "An account with this email already exists.";

// Whether saving failed because another account already has this value.
function isTaken(error: unknown, field: "email" | "nameKey"): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002" &&
    String(error.meta?.target).includes(field)
  );
}

export type AuthFormState =
  | { errors?: { name?: string[]; email?: string[]; password?: string[] }; message?: string }
  | undefined;

export async function signup(
  state: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const result = SignUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors };
  }

  const { name, email, password } = result.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { errors: { email: [EMAIL_TAKEN] } };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    await prisma.user.create({
      data: { name, nameKey: getNameKey(name), email, password: hashedPassword },
    });
  } catch (error) {
    if (isTaken(error, "nameKey")) return { errors: { name: [NAME_TAKEN] } };
    if (isTaken(error, "email")) return { errors: { email: [EMAIL_TAKEN] } };
    throw error;
  }

  redirect("/login?registered=true");
}

// Names an account that has no name of its own yet, and the teams it already
// submitted, which opponents see. Does nothing to an account with a name.
export async function chooseName(
  state: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const result = PlayerNameSchema.safeParse(formData.get("name"));
  if (!result.success) return { errors: { name: result.error.flatten().formErrors } };
  const name = result.data;

  try {
    await prisma.$transaction(async (tx) => {
      const { count } = await tx.user.updateMany({
        where: { id: userId, nameKey: null },
        data: { name, nameKey: getNameKey(name) },
      });
      if (count === 0) return;
      await tx.submittedTeam.updateMany({ where: { playerId: userId }, data: { playerName: name } });
    });
  } catch (error) {
    if (isTaken(error, "nameKey")) return { errors: { name: [NAME_TAKEN] } };
    throw error;
  }

  redirect("/packs");
}

export async function login(
  state: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const result = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors };
  }

  try {
    await signIn("credentials", {
      email: result.data.email,
      password: result.data.password,
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: "Invalid email or password." };
    }
    throw error;
  }
}
