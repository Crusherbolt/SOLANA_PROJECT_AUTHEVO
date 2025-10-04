
Authevo - Project scaffold (Anchor + Next.js + Verifier stub)
============================================================

This repository provides a working scaffold to build **Authevo**: a WebAuthn-based biometric identity system with an Anchor program on Solana.

Structure
---------
/programs/authevo_identity/       - Anchor program (Rust)
/app                              - Next.js frontend with WebAuthn example
/verifier                         - Node verifier stub (uses fido2-lib)

Important: WebAuthn attestation/assertion verification is non-trivial. This scaffold provides a starting point and a verifier stub. For production, follow the instructions below to validate attestation using fido2-lib and extract the credential public key, then call the on-chain create_identity instruction.

How to install and run (dev)
----------------------------
Requirements:
- Node.js (>=18)
- Rust + Anchor CLI
- Solana CLI

1) Build & deploy Anchor program (if not already)
   - Edit Anchor.toml and replace 'REPLACE_WITH_YOUR_PROGRAM_ID' under [programs.devnet] with your deployed program id.
   - In Solana Playground you already deployed; if using local Anchor/solana, run:
     > anchor build
     > anchor deploy --provider.cluster devnet
   - After deployment, update declare_id! in programs/authevo_identity/src/lib.rs with your program id (optional, Anchor.toml mapping is usually enough).

2) Frontend
   - cd app
   - npm install
   - npm run dev
   - Open http://localhost:3000 and click "Register with WebAuthn". Browser will prompt for fingerprint/FaceID if platform authenticator available.

3) Verifier (stub)
   - cd verifier
   - npm install
   - npm start
   - Endpoint: POST /verify-attestation accepts { attestation: base64 } and saves file latest_attestation.bin

How to connect WebAuthn to Solana
---------------------------------
- Use a server-side FIDO2 library (fido2-lib in Node) to validate the attestation response from the browser (which includes the credential public key in COSE format).
- Convert the COSE public key to an ed25519 public key or a 32-byte Pubkey representation suitable for storing on Solana. (Note: WebAuthn keys may be ES256 or EdDSA depending on authenticator; converting formats may be required).
- Once you have a 32-byte public key (or a serialized representation your on-chain program accepts), call the create_identity RPC on your Anchor program to store it on-chain.

Updating program ID
-------------------
- Edit Anchor.toml: set authevo_identity = "YOUR_PROGRAM_ID"
- (Optional) Edit programs/authevo_identity/src/lib.rs and update declare_id!("REPLACE...") to your program id string.
- Rebuild/redeploy if you changed the program code.

Notes & Next steps
------------------
- This scaffold is intentionally minimal to get you started quickly. Production-grade WebAuthn verification and COSE key handling require careful implementation:
  - Use fido2-lib to validate attestation and assertions.
  - Understand authenticator transports and attestation formats.
  - Consider mapping WebAuthn credentials to on-chain key types (e.g., use a deterministic derived ed25519 key or store COSE key bytes as metadata on-chain).
- For help, ask me to generate:
  - A full Node verifier using fido2-lib that extracts publicKey and converts it to ed25519.
  - Anchor client code (JS) to call create_identity, rotate_identity, revoke_identity with PDAs.

Good luck — you can now run the frontend and verifier locally and connect to your deployed Anchor program on devnet.
