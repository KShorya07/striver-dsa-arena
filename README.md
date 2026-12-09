<!--
  Striver DSA Arena
  A focused workspace for structured DSA practice.
-->

<div align="center">

# Striver DSA Arena

### A focused workspace to plan, practise, and track your DSA journey.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20Arena-0969DA?style=for-the-badge&logo=github)](https://kshorya07.github.io/striver-dsa-arena/)
[![Repository](https://img.shields.io/badge/GitHub-Source%20Code-181717?style=for-the-badge&logo=github)](https://github.com/KShorya07/striver-dsa-arena)
[![Deploy](https://img.shields.io/github/actions/workflow/status/KShorya07/striver-dsa-arena/pages.yml?branch=main&label=Pages%20deployment&style=for-the-badge&logo=githubactions)](https://github.com/KShorya07/striver-dsa-arena/actions)

<br />

**One roadmap. Daily consistency. Measurable progress.**

[Explore the live app](https://kshorya07.github.io/striver-dsa-arena/) · [Report a bug](https://github.com/KShorya07/striver-dsa-arena/issues) · [Request a feature](https://github.com/KShorya07/striver-dsa-arena/issues)

</div>

---

## Overview

**Striver DSA Arena** is a browser-based workspace built to make structured Data Structures and Algorithms practice easier to manage. It brings a topic-wise problem roadmap, progress tracking, daily goals, activity insights, and links to popular coding platforms into one clean interface.

Instead of juggling spreadsheets, bookmarks, and separate progress notes, use one place to keep your practice organised and review your consistency over time.

> **Live application:** https://kshorya07.github.io/striver-dsa-arena/

## Why Striver DSA Arena?

- **Stay structured** — work through a topic-wise A2Z problem roadmap.
- **Build consistency** — keep a daily target of five problems in sight.
- **See your progress** — track solved questions, completion percentage, and streaks.
- **Understand your habits** — review your activity heatmap, daily chart, and practice insights.
- **Keep resources close** — open available LeetCode, GeeksforGeeks, TUF, and video links from the problem list.
- **Choose your workspace** — switch between dedicated light and dark themes.

## Features

| Feature | What it does |
| --- | --- |
| A2Z problem roadmap | Browse and practise problems organised by topic/module. |
| Search and filters | Find problems by title, topic, difficulty, and progress status. |
| Solve tracking | Mark questions as solved and follow overall roadmap completion. |
| Daily aim | Track progress towards a five-problem daily goal. |
| Streak tracking | See consecutive days with recorded solved problems. |
| Activity heatmap | Explore your day-by-day practice history across the last 12 months. |
| Daily activity chart | Review solved-question activity over the last 14 days. |
| Practice insights | See weekly activity, best day, current streak, and revision count. |
| Revision and favourites | Star important questions and mark problems to revisit. |
| Platform resources | Open available problem and learning links without leaving the workflow. |
| LeetCode / GFG sync | Connect supported public profile information to update matching roadmap progress. |
| Cloud account | Sign in and sync saved progress through the configured Supabase project. |
| Export | Download a copy of your tracked progress. |
| Admin view | Role-restricted user overview for authorised administrators. |
| Theme switcher | Choose light or dark appearance; the selection is remembered. |

*Some integrations depend on the availability and behaviour of the external platform APIs. Sync coverage can vary by platform and profile visibility.*

## Product preview

Open the deployed application to explore the current interface and features:

<div align="center">

[![Open Striver DSA Arena](https://img.shields.io/badge/OPEN%20THE%20ARENA-Launch%20Live%20Application-2DA44E?style=for-the-badge)](https://kshorya07.github.io/striver-dsa-arena/)

</div>

## Tech stack

| Layer | Technology |
| --- | --- |
| Structure | HTML5 |
| Styling | CSS3 |
| Application logic | Vanilla JavaScript |
| Authentication and cloud data | Supabase |
| Browser-side persistence | Local Storage |
| Hosting | GitHub Pages |
| Deployment automation | GitHub Actions |

The application is intentionally lightweight: there is no frontend framework or build step required for the static site.

## Getting started

You can use the hosted version directly or run the project locally.

### 1. Use the live application

Visit **[Striver DSA Arena](https://kshorya07.github.io/striver-dsa-arena/)**.

### 2. Run locally

Clone the repository:

```bash
git clone https://github.com/KShorya07/striver-dsa-arena.git
cd striver-dsa-arena
```

Start a local static server from the project directory. For example, with Python:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

> You can also use a static development server extension in your editor. Opening the HTML file directly may not work reliably for every browser feature.

## Supabase configuration

Cloud authentication and cross-device progress sync require a Supabase project. The frontend reads its public client configuration from `config.js`.

1. Create or select a Supabase project.
2. Configure the authentication providers and redirect URLs for your local and deployed origins.
3. Set up the database table, row-level security policies, and admin RPC required by the application.
4. Add your project's **Project URL** and **publishable/anon client key** to `config.js`.
5. Deploy the required Edge Function if you want to use the server-side GFG sync workflow.
6. Test sign-in, progress saving, and sync using a non-admin account before enabling administrator access.

Example client configuration:

```js
window.APP_CONFIG = {
  SUPABASE_URL: "https://YOUR_PROJECT.supabase.co",
  SUPABASE_ANON_KEY: "YOUR_PUBLIC_PUBLISHABLE_KEY"
};
```

### Security notes

- Only a Supabase **publishable key** (or legacy anon key) belongs in browser-side configuration.
- **Never** put a service-role key, database password, or other secret in `config.js`, frontend JavaScript, or a public repository.
- Keep Row Level Security enabled and restrict each user's progress access to their own records.
- The admin interface must be backed by server-side role checks and appropriately restricted database functions. Hiding an admin panel in the browser is not a security boundary.
- Configure administrator roles through trusted Supabase tooling, not from client-side code.

## How progress is stored

- **Without cloud sign-in:** progress is stored in the current browser using Local Storage.
- **With cloud sign-in:** the application can save progress to the configured Supabase account.
- **Export:** use the Export action to keep an independent copy of your tracked data.

Browser-local data does not automatically move between browsers or devices. Sign in and use cloud sync where configured, and keep periodic exports as a backup.

## Deployment

The project is hosted with **GitHub Pages**. The workflow in `.github/workflows/pages.yml` deploys the repository when changes are pushed to the `main` branch, and can also be run manually from GitHub Actions.

To deploy your own fork:

1. Fork this repository.
2. In your repository settings, enable GitHub Pages with **GitHub Actions** as the build and deployment source.
3. Configure your Supabase project and allowed redirect URLs, if using cloud features.
4. Push your changes to `main`.
5. Follow the workflow run in the **Actions** tab.

## Project structure

```text
striver-dsa-arena/
├── index.html                 # Application layout
├── style.css                  # UI styles and light/dark themes
├── app.js                     # Application logic and interactions
├── config.js                  # Public Supabase client configuration
├── data/
│   └── striver-a2z-474.json   # Problem roadmap data
├── supabase/
│   └── functions/             # Server-side Supabase functions
└── .github/
    └── workflows/
        └── pages.yml          # GitHub Pages deployment workflow
```

## Contributing

Ideas, bug reports, and improvements are welcome.

1. Check the [existing issues](https://github.com/KShorya07/striver-dsa-arena/issues) before opening a new one.
2. Create a focused issue describing the problem or proposed improvement.
3. Fork the repository and create a feature branch.
4. Keep changes small and aligned with the existing lightweight architecture.
5. Test the affected flows in both light and dark themes.
6. Open a pull request with a clear summary and testing notes.

For bugs, include the browser, steps to reproduce, expected behaviour, and actual behaviour. Please do not include passwords, access tokens, session cookies, or other secrets in issues.

## Roadmap

Potential areas for continued improvement:

- More robust and transparent platform-sync coverage.
- Better progress analytics and review workflows.
- Accessibility and keyboard-navigation refinements.
- Additional quality-of-life improvements for daily practice.

Have an idea? [Open a feature request](https://github.com/KShorya07/striver-dsa-arena/issues/new).

## Acknowledgements

- [Striver / takeUforward](https://takeuforward.org/) for the A2Z DSA learning roadmap inspiration.
- [Supabase](https://supabase.com/) for authentication and cloud data capabilities.
- [GitHub Pages](https://pages.github.com/) and [GitHub Actions](https://github.com/features/actions) for hosting and deployment.
- The wider competitive-programming community and the platforms that provide problem-solving resources.

Striver DSA Arena is an independent community project and is not affiliated with or endorsed by takeUforward, LeetCode, GeeksforGeeks, or the other linked platforms. Their names and trademarks belong to their respective owners.

---

<div align="center">

**Made for consistency, built for problem solvers.**

[Live Demo](https://kshorya07.github.io/striver-dsa-arena/) · [Source Code](https://github.com/KShorya07/striver-dsa-arena) · [Issues](https://github.com/KShorya07/striver-dsa-arena/issues)

</div>
