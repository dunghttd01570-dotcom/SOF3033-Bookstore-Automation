"use strict";

require("dotenv").config();

const bcrypt = require("bcryptjs");
const { db, initializeDatabase } = require("./db");

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Quản trị viên Mộc Thư";

  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in .env before running this command.");
  }

  await initializeDatabase();
  if (await db("users").where({ email }).first("id")) {
    throw new Error(`An account with ${email} already exists. No account was changed.`);
  }

  await db("users").insert({
    name,
    email,
    password_hash: await bcrypt.hash(password, 12),
    role: "admin"
  });
  console.log(`Administrator account created for ${email}.`);
}

createAdmin()
  .catch(error => {
    console.error("Could not create administrator:", error.message);
    process.exitCode = 1;
  })
  .finally(() => db.destroy());
