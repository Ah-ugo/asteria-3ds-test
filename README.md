# Asteria 3DS Test Server

Minimal Express server for receiving the browser return from an Asteria International Cards 3DS redirect and checking transaction status.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set `ASTERIA_TOKEN` to your sandbox Bearer token.

## Run

```bash
npm run dev
```

Open http://localhost:3000 to confirm the server is running.

Callback URL:

```text
http://localhost:3000/payment/callback
```

Use that URL as `redirectUrl` in the Setup request only if the Asteria API accepts it and the sandbox can reach your machine. For an external redirect from the payment provider, localhost may not be reachable; use an HTTPS tunnel and configure its public URL instead.

## Check status

```text
GET http://localhost:3000/api/status/<txnRef>
```

The callback page only confirms that the browser returned. Confirm payment outcome using the Status API. Do not store or log CVV, OTP, or bearer tokens.
