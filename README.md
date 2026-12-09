<!-- Striver DSA Arena | Project documentation -->

<div align="center">

# Striver DSA Arena

### Your personal workspace for consistent Data Structures & Algorithms practice.

**A structured roadmap. A clear daily target. Progress you can actually see.**

[![Launch App](https://img.shields.io/badge/LAUNCH%20APP-0969DA?style=for-the-badge&logo=githubpages&logoColor=white)](https://kshorya07.github.io/striver-dsa-arena/)
[![GitHub Actions](https://img.shields.io/github/actions/workflow/status/KShorya07/striver-dsa-arena/pages.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=deployment)](https://github.com/KShorya07/striver-dsa-arena/actions)
[![Issues](https://img.shields.io/github/issues/KShorya07/striver-dsa-arena?style=for-the-badge&logo=github)](https://github.com/KShorya07/striver-dsa-arena/issues)

[Live application](https://kshorya07.github.io/striver-dsa-arena/) · [Source code](https://github.com/KShorya07/striver-dsa-arena) · [Report an issue](https://github.com/KShorya07/striver-dsa-arena/issues/new)

</div>

---

## Overview

**Striver DSA Arena** is a lightweight web application for organising and tracking your Data Structures and Algorithms preparation. It brings a topic-wise A2Z problem roadmap, daily practice goals, progress tracking, activity analytics, and useful coding-platform resources into one focused workspace.

The goal is simple: spend less time managing your preparation and more time solving problems.

## At a glance

| | Capability | |
|:---:|---|---|
| 🧭 | **Structured roadmap** | Explore problems organised by topic and module. |
| 🎯 | **Daily target** | Track your progress towards a five-problem daily aim. |
| 📈 | **Progress overview** | Monitor solved questions, completion, and streaks. |
| 🗓️ | **Activity insights** | Review your practice history with a heatmap and daily chart. |
| 🔄 | **Platform sync** | Sync supported public LeetCode and GeeksforGeeks profile data. |
| ☁️ | **Cloud progress** | Sign in to save progress with Supabase. |

## Features

### Practice management
- Topic- and module-wise A2Z problem roadmap.
- Search by problem title and filter by topic, difficulty, or status.
- Mark questions as solved and track overall completion.
- Star important questions and keep track of revision items.
- Open available problem, editorial, and learning resources from the list.

### Goals and analytics
- Daily aim tracker for five problems.
- Practice streak and solved-question summaries.
- Activity heatmap for a year of recorded practice.
- Daily solved chart and practice insights.

### Accounts and data
- Browser-based progress persistence.
- Optional Supabase authentication and cloud progress sync.
- Supported LeetCode and GFG profile sync.
- Export your tracked progress.
- Role-restricted administrator overview.

> **Integration note:** External platforms can change their APIs, response formats, and access limits. Sync availability and coverage may therefore vary. Sync should not be treated as a guaranteed complete history of every submission.

## Tech stack

| Area | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Authentication & cloud data | Supabase |
| Local persistence | Browser Local Storage |
| Hosting | GitHub Pages |
| CI/CD | GitHub Actions |

The frontend is intentionally framework-free and does not require a build step.

## Get started

### Use the hosted app

Go to **[Striver DSA Arena](https://kshorya07.github.io/striver-dsa-arena/)** and start practising.

### Run it locally

**1. Clone the repository**

```bash
git clone https://github.com/KShorya07/striver-dsa-arena.git
cd striver-dsa-arena
```

**2. Start a local server**

```bash
python -m http.server 8000
```

**3. Open the app**

Visit [http://localhost:8000](http://localhost:8000).

You can also use a static server extension in your code editor. Running through a local server is recommended over opening `index.html` directly.

## Supabase setup

Cloud authentication and cross-device progress require a Supabase project. The browser reads its public client configuration from `config.js`.

1. Create a Supabase project.
2. Configure authentication providers and redirect URLs for your local and deployed app URLs.
3. Set up the required database table, Row Level Security (RLS) policies, and administrator RPC.
4. Add your Supabase project URL and public publishable (or legacy anon) key to `config.js`.
5. Deploy the required Edge Function if you plan to use the server-side GFG sync workflow.
6. Test sign-in and progress saving with a regular account before enabling administrator access.

Example:

```js
window.APP_CONFIG = {
  SUPABASE_URL: "https://YOUR_PROJECT.supabase.co",
  SUPABASE_ANON_KEY: "YOUR_PUBLIC_PUBLISHABLE_KEY"
};
```

### Security essentials

- Only a public **publishable/anon key** belongs in frontend configuration.
- Never expose a Supabase service-role key, database password, private token, or session secret in browser code or a public repository.
- Keep RLS enabled and ensure users can access only their own progress records.
- Enforce administrator permissions on the server/database side. Hiding an admin panel in the UI is not access control.
- Assign administrator roles only through trusted Supabase tooling.

## Data and privacy

- **Local use:** progress is stored in the current browser.
- **Cloud account:** when configured and signed in, progress can be saved to Supabase.
- **Export:** download a copy of your tracked data as a backup.

Local browser data does not automatically transfer between browsers or devices. Use cloud sync where configured and export backups periodically.

## Project structure

```text
striver-dsa-arena/
├── index.html                 # Application structure
├── style.css                  # Interface styling
├── app.js                     # Application logic
├── config.js                  # Public Supabase client configuration
├── data/
│   └── striver-a2z-474.json   # Roadmap problem data
├── supabase/
│   └── functions/             # Supabase Edge Functions
└── .github/
    └── workflows/
        └── pages.yml          # GitHub Pages deployment
```

## Deployment

The project uses **GitHub Pages** with GitHub Actions.

To deploy your own fork:

1. Fork this repository.
2. In your repository settings, configure Pages to use **GitHub Actions**.
3. Add your own Supabase configuration if you need cloud features.
4. Push changes to the `main` branch.
5. Check the **Actions** tab for the deployment result.

Workflow file: `.github/workflows/pages.yml`.

## Contributing

Suggestions, bug reports, and improvements are welcome.

1. Check the [existing issues](https://github.com/KShorya07/striver-dsa-arena/issues).
2. Open an issue describing the bug or feature you have in mind.
3. Fork the repository and create a focused feature branch.
4. Make your changes and test the affected functionality.
5. Open a pull request with a clear summary and testing notes.

For bug reports, include your browser, reproduction steps, expected result, and actual result. Do not post passwords, access tokens, cookies, or other secrets.

## Roadmap

Areas for future improvement include:

- More resilient platform-sync coverage and clearer sync diagnostics.
- More detailed progress analytics and revision workflows.
- Accessibility and keyboard-navigation improvements.
- Further refinements to the daily practice experience.

Have an idea? [Suggest a feature](https://github.com/KShorya07/striver-dsa-arena/issues/new).

## Acknowledgements

- [Striver / takeUforward](https://takeuforward.org/) — inspiration for the A2Z DSA learning roadmap.
- [Supabase](https://supabase.com/) — authentication and cloud data.
- [GitHub Pages](https://pages.github.com/) and [GitHub Actions](https://github.com/features/actions) — hosting and deployment.
- The competitive-programming community and the platforms that make learning resources available.

Striver DSA Arena is an independent community project and is not affiliated with or endorsed by takeUforward, LeetCode, or GeeksforGeeks. All product names and trademarks belong to their respective owners.

---

<div align="center">

**Built to make consistency easier.**

[🚀 Open Striver DSA Arena](https://kshorya07.github.io/striver-dsa-arena/)

</div>
