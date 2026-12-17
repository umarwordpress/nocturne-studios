// Promote an existing, email-verified account to admin.
//   node --env-file=.env.local scripts/make-admin.ts person@example.com
// Admin can never be chosen at sign-up; this script is the only way in, and it is audited.
import postgres from "postgres";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/make-admin.ts <email>");
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
try {
  const [u] = await sql`select id, role, email_verified from "user" where email = ${email}`;
  if (!u) throw new Error(`No account with email ${email}. Register it first.`);
  if (!u.email_verified) throw new Error("Verify the email address before promoting it.");
  if (u.role === "admin") {
    console.log(`${email} is already an admin.`);
  } else {
    await sql.begin(async (tx) => {
      await tx`update "user" set role = 'admin', updated_at = now() where id = ${u.id}`;
      await tx`insert into audit_logs (actor_id, action, entity_type, entity_id, reason, before, after)
               values (null, 'user.role.change', 'user', ${u.id}, 'scripts/make-admin', ${sql.json({ role: u.role })}, ${sql.json({ role: "admin" })})`;
      // Drop existing sessions so the new role applies on next sign-in.
      await tx`delete from session where user_id = ${u.id}`;
    });
    console.log(`${email} is now an admin. They need to log in again.`);
  }
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
