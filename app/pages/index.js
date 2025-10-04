import Head from "next/head";
import { useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("idle");
  const register = async () => {
    setStatus("requesting WebAuthn create...");

    // Simple WebAuthn create call - real deploy should use challenge from server.
    const publicKey = {
      challenge: Uint8Array.from(window.crypto.getRandomValues(new Uint8Array(32))),
      rp: { name: "Authevo" },
      user: { id: Uint8Array.from(window.crypto.getRandomValues(new Uint8Array(16))), name: "user@example.com", displayName: "User" },
      pubKeyCredParams: [{ alg: -7, type: "public-key" }],
      authenticatorSelection: { authenticatorAttachment: "platform" },
      timeout: 60000,
      attestation: "none"
    };

    try {
      const cred = await navigator.credentials.create({ publicKey });
      // Send attestation to backend to extract public key and register on-chain
      const resp = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attestation: arrayBufferToBase64(cred.rawId) })
      });
      const j = await resp.json();
      setStatus("registered: " + JSON.stringify(j));
    } catch (e) {
      console.error(e);
      setStatus("failed: " + e.message);
    }
  };

  return (
    <div style={{padding:30}}>
      <Head><title>Authevo Demo</title></Head>
      <h1>Authevo - WebAuthn Registration</h1>
      <button onClick={register}>Register with WebAuthn (fingerprint)</button>
      <p>Status: {status}</p>
      <p>Note: This demo stores attestation bytes and shows server response. Full verification uses fido2-lib.</p>
    </div>
  );
}

function arrayBufferToBase64(buf){
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
