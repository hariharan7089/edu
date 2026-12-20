// Creates a demo school with a school admin, a teacher and a student for local testing.
// Passwords are random and written to .env.local (git-ignored). Re-running resets them.
// Usage:  node scripts/create-test-accounts.cjs
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const SCHOOL = "Greenfield Demo School";
const GRADE = 8;
const accounts = [
  { key: "ADMIN", name: "Priya Raman", email: "schooladmin@edulearn.test", role: "admin" },
  { key: "TEACHER", name: "Arun Kumar", email: "teacher@edulearn.test", role: "teacher", standard: GRADE },
  { key: "STUDENT", name: "Meera Shankar", email: "student@edulearn.test", role: "student", standard: GRADE },
];

const root = path.join(__dirname, "..");
const envFile = fs.readFileSync(path.join(root, ".env"), "utf8");
const match = envFile.match(/^MONGODB_URL=(.*)$/m);
if (!match) {
  console.error("MONGODB_URL not found in .env");
  process.exit(1);
}
const url = match[1].trim().replace(/^["']|["']$/g, "");
const makePassword = () => "Edu-" + crypto.randomBytes(6).toString("base64url");

(async () => {
  try {
    await mongoose.connect(url, { serverSelectionTimeoutMS: 20000 });
    const db = mongoose.connection.db;
    const users = db.collection("users");
    const schools = db.collection("schools");
    const now = new Date();

    const admin = accounts.find((a) => a.role === "admin");
    await schools.updateOne(
      { organiseremail: admin.email },
      { $set: { schoolname: SCHOOL, organisertype: "Principal", updatedAt: now }, $setOnInsert: { createdAt: now, __v: 0 } },
      { upsert: true }
    );

    const envLines = [];
    for (const a of accounts) {
      const password = makePassword();
      const doc = { name: a.name, role: a.role, school: SCHOOL, password: await bcrypt.hash(password, 10), updatedAt: now };
      if (a.standard) doc.standard = a.standard;
      await users.updateOne({ email: a.email }, { $set: doc, $setOnInsert: { email: a.email, createdAt: now, __v: 0 } }, { upsert: true });
      envLines.push(`TEST_${a.key}_EMAIL=${a.email}`, `TEST_${a.key}_PASSWORD=${password}`);
      console.log(`${a.role.padEnd(8)} ${a.email}`);
    }

    // Replace any previous TEST_* lines in .env.local, keep everything else
    const localPath = path.join(root, ".env.local");
    const existing = fs.existsSync(localPath) ? fs.readFileSync(localPath, "utf8") : "";
    const kept = existing.split(/\r?\n/).filter((l) => l && !/^TEST_(ADMIN|TEACHER|STUDENT)_/.test(l) && !/^# Demo school/.test(l));
    fs.writeFileSync(localPath, [...kept, `# Demo school "${SCHOOL}" accounts (scripts/create-test-accounts.cjs)`, ...envLines, ""].join("\n"));
    console.log(`School: ${SCHOOL}, grade ${GRADE}. Passwords saved to .env.local`);
    process.exit(0);
  } catch (err) {
    console.error("Failed:", String(err.message).replace(/\/\/[^@]*@/g, "//<creds>@"));
    process.exit(1);
  }
})();
