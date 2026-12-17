# Truth Engine — Immutable State Ledger

![tests](https://github.com/rcortez056-spec/truth-engine-immutable-ledger/actions/workflows/tests.yml/badge.svg)

Append-only event log with hash chaining. Every entry is recorded as a permanent, verifiable fact. The ledger API only appends.

## What It Does

- Every entry is hash-chained to the previous entry in its transaction
- The ledger API only appends. Edits made behind its back are not prevented, they are detected by the verifier
- Full audit trail with chain integrity verification
- Live ledger stats in the demo: entries, transactions, chain length

## Architecture

- **Layer 1:** Append-only event log
- **Layer 2:** Hash chaining. The demo uses a simple 32-bit non-cryptographic hash for illustration; SHA-256 is the intended hash for real use
- **Layer 3:** Chain integrity verifier — recomputes every entry's hash and data checksum and checks each link. The demo has a button that edits an entry so you can watch it get caught

## Status

Working demo (single-page, runs in the browser) | [View Live Demo](https://immutable-3-ramon.netlify.app/)

## Tests

`node tests/verify.test.js` loads the ledger logic from the demo page and tampers with it: edited state, action, metadata, timestamp and hashes, a deleted middle entry, and swapped entries. All are caught.

## Honest limits

- Dropping the last entry of a transaction is not detected, because the chain is per transaction and nothing outside the ledger remembers its length or head hash.
- The demo hash is 32-bit and not cryptographic. Someone who can edit the data can also recompute these hashes. SHA-256 with a head hash stored somewhere the writer cannot reach is the real-use design.
- It is a single-page, in-memory demo, not a storage engine.

## Built By

Ramon Cortez — AI Architect 
