# Fogline

[Play a crossing](https://zuotu295.github.io/fogline-genlayer/) · [Contract](https://explorer-studio.genlayer.com/address/0x417b2bF32822357Af941cDe2967bCF9E98E2D586) · [Deployment](https://explorer-studio.genlayer.com/transactions/0x10e1b86f117da1488dd467004feff1822f225951b6e20e6406c6c192f95e121c)

**Gaming** · Sixteen ferries enter a fog bank. You have five radio questions to isolate one. The fog is adversarial. It always answers in the way that leaves the most ships possible. No server or hidden random seed chooses a winner.

## Play

- Open **Last crossing** to read a completed game from Studionet without signing. Select any ferry to inspect its four traits.
- Choose **New crossing**, then **Sign aboard** with your browser wallet. Ask “Does it fly a blue flag and carry letters?” A yes would leave four ships. Expect a no and twelve survivors.
- Try “Is its lamp glowing?” or “Does it have a square sail?” Read the interpreted filter, answer and remaining count. To win, leave one ship by the fifth valid signal. Try finishing with two compound questions for a harder route.

Each captain has independent route IDs. The browser retains the most recent route per wallet locally. Starting another game leaves the prior voyage on-chain. Read a known log with `voyage(captain, route)`. All questions are public.

## Rules you can audit

Independent GenLayer executions translate untrusted yes/no questions into one or two positive trait matches. They can interpret paraphrase and negation. The validator must reproduce the exact normalized filter. The deterministic contract computes both partitions. Ties keep the group with the lowest surviving ship ID, even when the phrasing is inverted. The same strategy is repeatable. Asking about each trait separately guarantees a four-move win.

Ship IDs 0–15 encode these bits from least significant to most significant.

| Bit | 0 | 1 |
| --- | --- | --- |
| 0 | Square sail | Triangular sail |
| 1 | Letters | Fruit |
| 2 | Dark lamp | Lit lamp |
| 3 | Blue flag | Red flag |

OR, IDs, names and ambiguous requests are outside the grammar. Models can still misinterpret a question. Every accepted move has a public filter and deterministic result. Empty filters, non-splitting questions and stale turn numbers revert without advancing the game. FOUND and LOST close the route permanently. Failed transactions can still consume test credits.

## Run and verify

Use Node 24, npm and Python 3.11+ from the repository root.

```sh
npm ci
npm test
npm run build
npm run dev
npm run verify
```

The frontend reads the deployed contract directly from Stable Studionet (chain 61999). Use an EIP-1193 wallet with Studionet test credits. No private keys, embedded signers or API tokens are required in the app. Wallet discovery uses EIP-6963 with an injected-provider fallback. Rejecting a signature leaves the form available. The client caps the consensus deposit at 0.2 GEN, stores a submitted hash locally, tracks consensus through finality and reads the latest finalized state. If tracking stalls, resume or inspect the explorer before retrying.

Local unit tests substitute GenVM host services and exercise the contract's own Python rules. The separate online verifier compares deployed source bytes with [the contract](contracts/main.py), checks sender, destination, finality, majority agreement and leader execution for five receipts in [the acceptance record](evidence.json), then reads finalized state. It issues no writes. To lint with genvm-linter 0.11.0, run `GENVM_VERSION=v0.2.16 genvm-lint check contracts/main.py`.

This build targets the recorded test deployment. A network reset requires a new deployment, fresh receipts and updated contract links. The browser and verifier both use the address in the evidence file.

### Browser acceptance

A separate Chromium run used an external EIP-1193 test harness to sign a real [Studionet transaction](https://explorer-studio.genlayer.com/transactions/0xc405832e6a5fa55bedf3ece8b52a323b0a5800fc4f6a5be35ee8cdd79a197497). The UI observed finality and refreshed its state. The harness and its signing material are excluded from the site. This check did not use a retail wallet extension.
