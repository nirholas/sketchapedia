# Security Policy

## Reporting a vulnerability

Please do not open a public issue for a vulnerability.

Use GitHub's private reporting: https://github.com/nirholas/sketchapedia/security/advisories/new

You will get an acknowledgement within 3 business days and a status update within 10. Fixes ship in the next release with credit to the reporter unless you prefer otherwise.

## Scope

In scope: this repository's code and its documented configuration. Out of scope: third-party services it talks to, and findings that need a compromised machine or a leaked key.

## Supported versions

The latest release (or the default branch when there are no releases) receives fixes.

<!-- pq-crypto:start -->
## Cryptography and post-quantum readiness

Reviewed 2026-12-10 against NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), NIST IR 8547 and NSA CNSA 2.0.

| Area | What this repository uses | Quantum status |
|---|---|---|
| Transport (Node.js) | TLS comes from the OpenSSL bundled with Node. `engines.node` is `^22.20.0 \|\| >=24.5.0`. No TLS verification is disabled in the source. | Node 22.20+ and 24.5+ bundle OpenSSL 3.5, which offers the hybrid X25519MLKEM768 key exchange (X25519 plus ML-KEM-768, FIPS 203) by default. Node 18 and 20 are end of life and bundle OpenSSL 3.0, which cannot negotiate it. |
| Transport (Python GPU worker) | `packages/model-vision/server/Dockerfile` builds on `nvidia/cuda:12.1.1-cudnn8-runtime-ubuntu22.04` with Python 3.11, whose OpenSSL is 3.0. Model weights are fetched over TLS to `$HF_HOME` at first use. | Not post-quantum: OpenSSL 3.0 cannot negotiate X25519MLKEM768. NVIDIA publishes CUDA runtime images for Ubuntu and Rocky only, none on a distribution with OpenSSL 3.5, and the CUDA 12.1 and torch cu121 pins tie the image to Ubuntu 22.04. Put the worker behind a TLS terminator on OpenSSL 3.5 and revisit the base when the CUDA pin moves. |
| Access tokens | `packages/security/src/jwt.ts` verifies HS256 JWTs only: `alg: none` and every asymmetric algorithm are rejected, the signature is checked with WebCrypto HMAC (constant time), and `exp`, `nbf`, `iss` and `aud` are enforced. Keys shorter than 32 bytes (256 bits) are now refused. Tests in `packages/security/src/jwt.test.ts` pin each rejection. | Symmetric. HMAC-SHA-256 keeps its margin against quantum search. |
| Token issuance | This repository does not issue or verify asymmetric tokens in source. The end-to-end fixture `tests-e2e/fixtures/tenant.ts` mints RS256 tokens with a test private key from the environment, and the e2e compose file hands the matching public key (`JWT_PUBLIC_KEY`) to the separately published gateway image. | The RS256 signing is test code and the verifier lives in that gateway image, not here, so there is no co-signature to add in this repository. RS256 is quantum-vulnerable; the ML-DSA move belongs with the issuer and the gateway. |

Dates that apply: NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable signatures and key establishment (RSA, ECDSA, EdDSA, ECDH) after 2030 and disallows them after 2035, and disallows 112-bit symmetric ciphers in 2030. CNSA 2.0 requires quantum-resistant algorithms in new US National Security System acquisitions from 2027-01-01. AES-256 and SHA-256 or stronger keep their security margin against quantum search.

Report a weakness in this section the same way as any other vulnerability. To re-run the scan: `node scripts/pq-scan.mjs <path-to-this-repo>` from [nirholas/three.ws](https://github.com/nirholas/three.ws).
<!-- pq-crypto:end -->
