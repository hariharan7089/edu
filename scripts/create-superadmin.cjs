// Creates (or resets the password of) a superadmin account in the database from MONGODB_URL in .env.
// Usage:  node scripts/create-superadmin.cjs <email> <password> [name]
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const [email, password, name = "Super Admin"] = process.argv.slice(2);
if (!email || !password) {
  console.error("Usage: node scripts/create-superadmin.cjs <email> <password> [name]");
  process.exit(1);
}

const envFile = fs.readFileSync(path.join(__dirname, "..", ".env"), "utf8");
const match = envFile.match(/^MONGODB_URL=(.*)$/m);
if (!match) {
  console.error("MONGODB_URL not found in .env");
  process.exit(1);
}
const url = match[1].trim().replace(/^["']|["']$/g, "");

(async () => {
  try {
    await mongoose.connect(url, { serverSelectionTimeoutMS: 20000 });
    const users = mongoose.connection.db.collection("users");
    const hashed = await bcrypt.hash(password, 10);
    const now = new Date();
    const existing = await users.findOne({ email });
    if (existing) {
      await users.updateOne({ email }, { $set: { password: hashed, role: "superadmin", updatedAt: now } });
      console.log(`Updated existing account ${email}: role superadmin, password reset.`);
    } else {
      await users.insertOne({ name, email, password: hashed, role: "superadmin", createdAt: now, updatedAt: now, __v: 0 });
      console.log(`Created superadmin account ${email}.`);
    }
    process.exit(0);
  } catch (err) {
    console.error("Failed:", String(err.message).replace(/\/\/[^@]*@/g, "//<creds>@"));
    process.exit(1);
  }
})();
