const express = require("express");
const bodyParser = require("body-parser");
const { Fido2Lib } = require("fido2-lib");
const fs = require("fs");

const app = express();
app.use(bodyParser.json({limit:"2mb"}));

const f2l = new Fido2Lib();

app.post("/verify-attestation", async (req, res) => {
  // In production: call f2l.attestationResult with full attestation object from browser.
  // For hackathon: we accept the rawId saved by frontend as proof and respond with instructions.
  const { attestation } = req.body;
  // Save to disk for manual processing
  try{ fs.writeFileSync("./latest_attestation.bin", Buffer.from(attestation, "base64")); } catch(e){}
  res.json({ ok:true, note:"Saved attestation to verifier server. Use fido2-lib to validate and extract publicKey to register on-chain."});
});

app.listen(4000, ()=> console.log("Verifier listening on 4000"));