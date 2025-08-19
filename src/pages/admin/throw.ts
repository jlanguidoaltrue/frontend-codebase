import type { NextApiRequest, NextApiResponse } from "next";

const API = process.env.API_BASE_URL || "http://localhost:3000"; // Express API

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") return res.status(405).end();

  try {
    const r = await fetch(`${API}/api/admin/throw`, {
      method: "GET",
      headers: {
        Authorization: (req.headers.authorization as string) || "",
      },
    });

    const data = await r.json().catch(() => ({}));
    return res.status(r.status).json(data);
  } catch (e: any) {
    return res.status(500).json({ error: e.message || "proxy error" });
  }
}
