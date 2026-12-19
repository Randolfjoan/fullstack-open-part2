# Full Stack Open — Part 2: doing HTTP requests

Delivery of the exercises **2.1 - 2.20** of the Full Stack Open course
(<https://fullstackopen.com/en/>), University of Helsinki / MOOC.fi.

Each part of the course is delivered in **its own repository**, with the
complete code, the tests that verify it, and a way to run it. This repository
is part 2.

---

## Who did what

This work was produced by a human owner working together with an AI engineer
agent. The split is deliberate and is part of the deliverable, because the
course asks for it to be explained.

**Randolf Joan — course owner and supervisor.**
Owns the architecture. Supervises and evaluates every design decision,
approves the ones that change the shape of the solution, and manages the
agentic loop: what the agent may build on its own, what needs a decision, and
what gets checked before it leaves the machine. Also owns the course
enrolment and the final submission to the exercise system.

**ATLAS — AI engineer (implementation and verification).**
Acts as the engineer who builds the thing, not as a typist. Concretely, for
this part:

- reads the course material and extracts the **literal** statement of every
  exercise, so the work is based on the official text and not on memory;
- designs and implements the three frontend applications and the server,
  following the exercise requirements one by one and the conventions of the
  repository;
- writes the automated test suite and the verification tooling, and runs them;
- packages the delivery (Docker, CI workflow, local verifier) and keeps the
  documentation honest about what was verified and what was not;
- prepares the submission to the course platform and reports the result,
  including its limits.

The human keeps the final decision on anything that matters and remains
responsible for what is delivered and published.

---

## What is in this repository

| Path | Exercises | What it is |
|---|---|---|
| `apps/course-info/` | 2.1 – 2.5 | *Course information*: a `Course` component in its own module, the exercise total computed with `reduce`, and support for an arbitrary number of courses. |
| `apps/phonebook/` | 2.6 – 2.17 | *Phonebook*: add a person, refuse duplicates, phone numbers, search filter, component refactor, server-backed state, a services module, delete, update, success and error notifications. |
| `apps/countries/` | 2.18 – 2.20 | *Data for countries*: search countries via `restcountries.com`, `show` button per match, and capital weather via OpenWeatherMap. |
| `server/` | 2.11 – 2.17 | The REST API (`/api/persons`) with `db.json` as the datastore: `GET`, `POST`, `PUT` and `DELETE`, answering `404` for a resource that does not exist. |

## Running it

With Docker (recommended):

```bash
docker compose up --build
# http://localhost:3011/course-info/
# http://localhost:3011/phonebook/
# http://localhost:3011/countries/
# http://localhost:3011/api/persons
```

> Port 3011 is the one used for the verification of this delivery. If it is
> taken on your machine, change it in `docker-compose.yml` (the container
> always listens on 3001 inside).

Without Docker (requires Node >= 20; CI builds with Node 22):

```bash
npm install
npm test        # 8 (countries) + 4 (course-info) + 9 (phonebook) + 10 (server) = 31 tests
npm run build
npm start       # Express server on http://127.0.0.1:3001
npm run dev     # Vite dev server for @fso/phonebook; /api proxies to 127.0.0.1:3001
```

To run the other frontend apps in development mode:

```bash
npm run dev --workspace @fso/course-info
npm run dev --workspace @fso/countries
```

### Full local verification

```bash
npm run verify
```

Runs, in order and stopping at the first failure: `npm test`, `npm run build`,
`docker build`, `docker run`, and HTTP probes against `/healthz`,
`/api/persons` and all three applications. It exits with code 0 only if
everything passes. This mirrors the steps in `.github/workflows/ci.yml`,
**locally**, with no dependency on any remote service.

> **Status of the remote CI:** the GitHub Actions workflow in this repository
> exists (`.github/workflows/ci.yml`), but the GitHub account is currently
> locked due to a billing issue (`The job was not started because your account
> is locked due to a billing issue`), so remote jobs fail before any step
> starts. The verification that accompanies this delivery is therefore the local
> one (`npm run verify`).

## Technical decisions

- **One repository per course part**, following the course convention of one
  directory per part, so the submission stays valid.
- **An npm workspaces monorepo**: the three frontends and the server share the
  toolchain and are installed, tested and built with one command.
- **A real backend instead of `json-server`.** The course uses `json-server`
  while teaching, but exercise 2.17 is about handling a failed request: a
  resource deleted in another browser. That behaviour only exists with a
  server that answers `404`, so the delivery ships a small Express API with
  the same `db.json` shape the course describes.
- **The server communication lives in its own module** (`services/persons.js`),
  as exercise 2.13 asks, and the application never lets a failed request
  escape as an unhandled rejection: every call is awaited and every failure
  becomes a visible notification.
- **State and handlers stay in the root component** (2.10): the extracted
  components are presentational.
- **One Docker image, one port.** The runtime serves both the API and the
  built frontends, runs as a non-root user (uid 10001) and has a
  `HEALTHCHECK`; the API and the static files therefore cannot drift apart.
- **Tests on both sides**: Vitest and Testing Library for the frontend,
  supertest for the API. The API tests write to a temporary `db.json`, so the
  suite never touches the repository data.

## How AI agents were used

The course allows the use of AI assistants; what it asks for is an explanation
of the approach. This is the simple version of how this part was produced:

1. **Measure before writing.** An agent read the official course material and
   extracted the literal statement of every exercise, so the work is based on
   the official text and not on memory.
2. **Write the code with an agent.** An agent produced the three applications
   and the server from that literal statement, following the conventions of
   this repository.
3. **Verify with an independent pass.** A separate verification step ran the
   tests and the build and checked each app against what the exercise asks
   for (for example: that the statistics of part 1 only appear when there are
   comments, or that a failed request becomes a notification instead of an
   unhandled rejection).
4. **Fix by evidence, not by opinion.** When a test failed, the code was
   corrected and the suite re-run until everything was green.
5. **Human review before publishing.** The owner reviews the diff, decides
   what is published, and submits it to the exercise system.

In short: AI accelerates the writing and the automated verification; the
responsibility for what is delivered stays with the person who delivers it.

## How this part is submitted

The course is migrating to a new platform, and the two systems handle the
parts differently. This part is a **part 0-5** part, so it goes through the
**old** exercise system:

- **Parts 0-5** (this one): the old system at
  <https://studies.cs.helsinki.fi/stats/courses/fullstackopen>. You upload the
  solution to GitHub and paste the link into that system.
- **Parts 6 onwards**: the new platform at <https://courses.mooc.fi>. One
  repository per part, with the required structure and the necessary automated
  tests. Passing the tests is mandatory, and in the last exercise of each part
  you submit the repository URL for review.

So for this part:

1. The code lives in this repository, on `main`, with the full test suite
   green and the local verifier returning exit 0.
2. In the old exercise system, part 2 is marked as completed and the link to
   this repository is pasted.

### A note on the platform's own guidance on AI

The course material has a section titled "Using LLMs". It does not forbid AI
assistants; it asks for them to be used in moderation, so that the learning
stays with the student: try on your own first, pinpoint the exact problem,
and use AI for explanations, debugging, peer review and design support rather
than as a substitute for thinking and practice.

This delivery follows that shape: the exercises were implemented from the
literal exercise statements, every claim is backed by an automated test that
runs locally, and the human owner reviews the diff and decides what is
submitted.

## The applications

| Path | What it is | Exercises |
|---|---|---|
| `apps/course-info/` | The information of the course, built from an array | 2.1 - 2.5 |
| `apps/phonebook/` | The phonebook, talking to the REST API of the server | 2.6 - 2.17 |
| `apps/countries/` | Data for countries: the search of the countries, the list with its `show` button and the weather of the capital | 2.18 - 2.20 |
| `server/` | The REST API of the phonebook, with its tests | 2.12 - 2.17 |

### Data for countries (2.18 - 2.20)

The application asks the [restcountries](https://restcountries.com) service
(current version `v3.1`, only the fields that the exercises need):

- more than ten matches: the user is asked to be more specific;
- exactly one match: the details of the country are shown;
- several matches: a `show` button next to each of them, which shows the
  details of that country (2.19);
- the details carry the weather of the capital (2.20), taken from
  OpenWeatherMap.

The key of OpenWeatherMap is **not** in the repository. Copy
`apps/countries/.env.example` to `apps/countries/.env.local` and set it:

```bash
# apps/countries/.env.local
VITE_WEATHER_KEY=your-key-here
```

Without a key the application still works: the weather panel says that the
weather is not available and why. There is a test for that case.

## Design system

All the applications of parts 1, 2 and 3 share **one stylesheet**,
`src/styles.css`, copied byte for byte into every app. That file is the whole
system: plain CSS, because the course does not introduce a CSS framework.

- **Tokens, not magic numbers.** One accent, one danger and one success
  colour; a fluid type scale (`clamp`) and a spacing scale.
- **Light and dark** come from the same tokens through `prefers-color-scheme`.
- **Responsive by construction.** The container is fluid and capped at `60rem`,
  rows wrap instead of overflowing, and every interactive target is at least
  `44px` tall. Measured at 375, 768, 1024 and 1440 px: no horizontal overflow.
- **Three building blocks.** `.card` (a raised group), `.row` (a label/value
  line) and `.alert` (one shape, two colours) are the only components, so the
  three parts look like one product.
- **Accessible by default.** Visible focus rings, labels bound to their inputs
  and `prefers-reduced-motion` support.

## License and credits

Course material: Full Stack Open, University of Helsinki (Creative Commons
licensed). The solution code in this repository is original work.
