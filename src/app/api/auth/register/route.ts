import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password || password.length < 6) {
      return Response.json({ error: "Name, email and a 6+ char password are required." }, { status: 400 });
    }
    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
    if (existing.length) {
      return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    const [user] = await db
      .insert(users)
      .values({ name, email: email.toLowerCase(), passwordHash: hashPassword(password) })
      .returning({ id: users.id, name: users.name, email: users.email });
    await createSession(user.id);
    return Response.json({ user });
  } catch {
    return Response.json({ error: "Registration failed." }, { status: 500 });
  }
}
