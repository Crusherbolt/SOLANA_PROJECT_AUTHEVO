import { parse } from "url";
import { writeFileSync } from "fs";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { attestation } = req.body;
  // For demo, we save the rawId to a file for later inspection.
  // In production, verify attestation using server-side FIDO2 libraries (fido2-lib).
  try {
    writeFileSync("/tmp/authevo_attestation.bin", Buffer.from(attestation, "base64"));
  } catch(e){
    // ignore write errors in some environments
  }
  res.json({ ok:true, note: "Attestation received. Use fido2-lib to validate and extract public key, then call create_identity on Solana." });
}
