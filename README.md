# Truth Engine — Immutable State Ledger

Append-only event log with hash chaining. Every entry is recorded as a permanent, verifiable fact. Zero UPDATE/DELETE.

## What It Does

- Every entry is hash-chained to the previous entry in its transaction
- UPDATE and DELETE are prohibited by design — the ledger only ever appends
- Full audit trail with chain integrity verification
- Live ledger stats in the demo: entries, transactions, chain length

## Architecture

- **Layer 1:** Append-only event log
- **Layer 2:** Hash chaining. The demo uses a simple 32-bit non-cryptographic hash for illustration; SHA-256 is the intended hash for real use
- **Layer 3:** Chain integrity verifier — detects any tampering

## Status

Working demo (single-page, runs in the browser) | [View Live Demo](https://immutable-3-ramon.netlify.app/)

## Built By

Ramon Cortez — AI Architect 
