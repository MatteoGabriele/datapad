<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/logo-dark.svg">
    <img src="./.github/assets/logo-light.svg" alt="datapad logo" width="120">
  </picture>
</p>

<h1 align="center">datapad</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/datapad"><img src="https://img.shields.io/npm/v/datapad?color=8b5cf6" alt="npm version"></a>
  <img src="https://img.shields.io/badge/dependencies-0-339933" alt="Zero dependencies">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

<p align="center">
  Minimal, privacy-friendly analytics. You choose where the data is stored.
</p>

## Install

```sh
npm install datapad
```

## Usage

```ts
import { datapad } from "datapad";

const analytics = datapad((event) => {
  fetch("/api/events", { method: "POST", body: JSON.stringify(event) });
});

analytics.track("signup", { plan: "pro" });
```

Page views are tracked automatically, including navigation in single-page apps.

## Events

Every event looks like this:

```ts
{
  name: "signup",
  data: { plan: "pro" },
  path: "/pricing",
  referrer: "www.google.com",
  device: "desktop",
  timezone: "Europe/Rome",
  timestamp: "2026-12-05T10:00:00.000Z",
}
```

| Field       | Description                                                                  |
| ----------- | ---------------------------------------------------------------------------- |
| `name`      | The event name. Page views are called `"pageview"`.                          |
| `data`      | Your own values: strings, numbers or booleans.                               |
| `path`      | The page path, without query string or hash.                                 |
| `referrer`  | The site the visitor came from (hostname only), or `null`.                   |
| `device`    | `"mobile"`, `"tablet"` or `"desktop"`, based on touch input and screen size. |
| `timezone`  | The browser timezone.                                                        |
| `timestamp` | When the event happened, as an ISO string.                                   |

## Saving data

The first argument is a function. datapad calls it every time an event fires, so you can save the event wherever you want.

```ts
const analytics = datapad(async (event) => {
  await supabase.from("events").insert({
    name: event.name,
    path: event.path,
    timezone: event.timezone,
    data: event.data,
    created_at: event.timestamp,
  });
});
```

If the function fails, datapad logs a warning and keeps going. It never throws into your app.

## Supabase

`supabaseAdapter` saves each event as a row in a Supabase table.

```ts
import { datapad } from "datapad";
import { supabaseAdapter } from "datapad/adapters/supabase";
import { supabase } from "./supabase";

const analytics = datapad(supabaseAdapter(supabase));
```

Create the table in the Supabase SQL editor. The policy lets visitors add events, but not read them.

```sql
create table events (
  id bigint generated always as identity primary key,
  name text not null,
  data jsonb not null,
  path text not null,
  referrer text,
  device text not null,
  timezone text not null,
  timestamp timestamptz not null
);

alter table events enable row level security;

create policy "Anyone can add events"
  on events for insert
  to anon, authenticated
  with check (true);
```

To use another table name, pass the `table` option.

```ts
datapad(supabaseAdapter(supabase, { table: "analytics" }));
```

## Options

```ts
datapad(saveEvent, {
  pageviews: false,
  trackLocalhost: true,
});
```

| Option           | Default | Description                               |
| ---------------- | ------- | ----------------------------------------- |
| `pageviews`      | `true`  | Track page views automatically.           |
| `trackLocalhost` | `false` | Track on `localhost`, useful for testing. |

## Debugging

During development, wrap your handler with `debug` to see every event in the browser console.

```ts
import { datapad } from "datapad";
import { debug } from "datapad/debug";

const saveEvent = supabaseAdapter(supabase);

const analytics = datapad(import.meta.env.DEV ? debug(saveEvent) : saveEvent, {
  trackLocalhost: true,
});
```

- Each event shows up as a group you can open, with the full event inside.
- After your handler runs, it shows how long it took. Errors are still reported by datapad.
- Call `debug()` without a handler to only show events, without saving them.
- On start, it warns you when nothing will be tracked: on localhost without `trackLocalhost`, or when the browser sends Global Privacy Control or Do Not Track.

`debug` is a separate entry, so it stays out of your production bundle.

## Stop tracking

```ts
analytics.stop();
```

## Privacy

datapad records what happens on your site, never who did it.

- No cookies, no storage, no user IDs.
- Query strings and hashes are removed from paths.
- Referrers are reduced to the hostname.
- Location is only the browser timezone, never the IP address.
- Nothing is tracked when the browser sends [Global Privacy Control](https://globalprivacycontrol.org) or Do Not Track.
- Nothing is tracked on the server.

Keep it that way: don't put personal data like emails or names in `data`.
