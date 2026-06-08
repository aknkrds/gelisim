import { Router } from "express";
import jwt from "jsonwebtoken";
import { pool } from "../../db/pool";
import { config } from "../../config";

export const authRouter = Router();

type DevLoginBody = {
  email?: string;
  name?: string;
  role?: string;
};

authRouter.post("/dev-login", async (req, res) => {
  if (process.env.NODE_ENV === "production") {
    res.status(404).json({ message: "Not Found" });
    return;
  }

  const body = (req.body ?? {}) as DevLoginBody;
  const email = String(body.email ?? "dev@gelisim.local").trim().toLowerCase();
  const name = String(body.name ?? "Demo Kullanıcı").trim() || "Demo Kullanıcı";
  const role = String(body.role ?? "super_admin").trim() || "super_admin";

  let userId: number;

  try {
    const existing = await pool.query<{ id: number }>("SELECT id FROM users WHERE email = $1 LIMIT 1", [email]);
    if (existing.rows[0]) {
      userId = Number(existing.rows[0].id);
    } else {
      const inserted = await pool.query<{ id: number }>(
        "INSERT INTO users (name, email, password_hash, is_active) VALUES ($1, $2, $3, TRUE) RETURNING id",
        [name, email, "dev"]
      );
      userId = Number(inserted.rows[0].id);
    }
  } catch {
    res.status(503).json({ message: "Database unavailable" });
    return;
  }

  const token = jwt.sign(
    {
      id: userId,
      email,
      role,
      permissions: []
    },
    config.jwtSecret,
    { expiresIn: "7d" }
  );

  res.status(200).json({
    token,
    user: {
      id: userId,
      email,
      role,
      name
    }
  });
});
