# L29 · Web apps 101: front-end, back-end, APIs & Docker setup
*AI Coder (Ed Donner) · Week 1 · Day 05 · Lecture 29 · Notes added 16 Dec 2026*

## Web apps: two halves
- The course projects are **web applications**: you use them through a browser.
- They usually have a **front-end** and a **back-end**, connected by **APIs**.

| | Front-end | Back-end |
|---|---|---|
| Runs where | In the user's browser (Chrome, Safari, Edge…), "the client" | On a **server** |
| Made of | **HTML** (the page) · **CSS** (the look) · **JavaScript** (interactivity and functionality) | Business logic: accessing a database, calling an LLM, calling other APIs |
| Also | | Serves the HTML, CSS and JS to the browser in the first place; holds the **secrets** (e.g. a `.env` file) |

- **APIs** connect the two: the front-end calls the back-end to get data to fill the page, or when the user presses a button (e.g. submit), and gets results back.

## This week's projects so far
| Project | Front-end | Back-end |
|---|---|---|
| Day 1 teaser | JavaScript | None |
| Day 3 Kanban board | JavaScript | None |
| Day 4 project | JavaScript | **JavaScript** (the part calling OpenRouter) |
| **Day 5 (today)** | JavaScript | **Python**: the most common back-end language for working with LLMs |

- Today's app is built *by* agents and itself *calls* an LLM.

## The front-end landscape
- **Vanilla**: plain HTML, CSS, JS, maybe a simple low-level library like **jQuery** (what Day 1 used).
- **Component frameworks**: UIs built from components that update themselves: **React** (one of the biggest), **Vue**, **Angular**, **Svelte**.
- **SPA (single-page app)**: the whole front-end loads in **one request**; components then make their own API calls to refresh. Very common.
- Written in **JavaScript** or its typed version, **TypeScript**.
- **Next.js** (made by **Vercel**, great for deployments): a higher-level application framework packaging routing, data fetching, and rendering on the client or the server. Used for the last few days and again today.

## LLMs and front-end: strong, but watch for slop
- Ed finds React and Next.js hard; coding agents have been a lifesaver because they're **very strong at front-end**.
- Caveat: LLM-built sites tend to **look alike**: often a purple hue, the row of three icons, a standard "LLM-generated" look.
- What great UX/UI people add: knowing how to **organise and communicate information** to make an impact on the user.
- So even when the first version looks great, **push back** on it until it's unique, interesting and good for your users. That's where you add value.

## Docker: a computer within your computer
- Docker gives you a **ring-fenced set of resources** on your machine, **isolated** from the outside world.
- A **lightweight alternative to virtual machines**.

**Why people love it**
- **Isolation**: whatever runs inside can't damage the outside world, which matters for **agentic coding**.
- **Portability**: build it once, deploy it elsewhere, and it usually just works (not always, but better than most alternatives).

**Three concepts**
| Concept | What it is | Analogy |
|---|---|---|
| **Dockerfile** | A file of instructions for installing and configuring things inside the box | A recipe |
| **Image** | Built **from** a Dockerfile; a snapshot ready to use | A blueprint |
| **Container** | Created **from** an image; a **live**, running, isolated environment | The actual box within your box |

- One image → **many containers**, each running in isolation.
- **Volumes**: ring-fenced storage that containers can use.
- Much more to come in later weeks.

## Installing Docker Desktop
1. Go to **docker.com** → **Download Docker Desktop** → pick your version.
2. Run it and **accept all the defaults**. On Windows, say yes to the **WSL** setup it suggests.
3. You might need to **restart** so your PATH updates.
4. Open Docker Desktop: the left panel shows **Containers** and **Images** (empty for a new install).
- Check the course resources for any install snags people have hit.