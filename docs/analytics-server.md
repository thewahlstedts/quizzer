# Running the Analytics server (GoatCounter)

Quizzer sends its Analytics to `https://stats.thewahlstedts.com/count` (set in `.github/workflows/deploy.yml`; see ADR 0005). This page is the setup for the box that already runs Caddy and `quizzer-server` (`thewahlstedts-genai`). Those files live in that repo, so adapt the snippets to how it's laid out.

## 1. DNS

Add an `A`/`AAAA` (or `CNAME`) record for `stats.thewahlstedts.com` pointing at the same machine as `quizzer.thewahlstedts.com`.

## 2. Container

Official image: `arp242/goatcounter` (2.7.0 is the newest tag as of writing). Docker Compose example:

```yaml
services:
  goatcounter:
    image: arp242/goatcounter:2.7.0
    restart: unless-stopped
    command: ["serve", "-automigrate", "-listen", ":8080", "-tls", "http"]
    volumes:
      - goatcounter-data:/home/goatcounter/goatcounter-data   # SQLite database lives here: back it up
    # No published ports: only Caddy, on the same Docker network, talks to it.

volumes:
  goatcounter-data:
```

## 3. Caddy

```caddyfile
stats.thewahlstedts.com {
	reverse_proxy goatcounter:8080
}
```

Caddy gets the certificate and sets `X-Forwarded-For`, which GoatCounter uses for the visitor's address.

## 4. Create the site and your login

```sh
docker compose exec goatcounter goatcounter db create site \
  -vhost=stats.thewahlstedts.com -user.email=YOUR_EMAIL
```

It asks for a password. The `-vhost` must match the hostname exactly: GoatCounter picks the site by the request's Host.

Then sign in at `https://stats.thewahlstedts.com`. Recommended settings:

- **Settings → Ignore IPs:** add your home IP so your own play isn't counted.
- Leave **Sessions** on: that's what tells visitors apart.

## 5. Check it works

Open `https://quizzer.thewahlstedts.com` from a phone (not an ignored IP). A visit to `/` should appear in the dashboard within about 10 seconds (GoatCounter writes hits in batches). Start a game and look for `solo-start-level-N` under the event list. If nothing shows up, open devtools → Network on the Quizzer page and look at the `count` request. GoatCounter explains rejected hits in an `X-Goatcounter` response header.
