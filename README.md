# KoreanGo

A gamified Korean practice app for **SNU Korean 1A, Chapters 4 & 5**
(일상생활 Everyday Life and 식당에서 At the Restaurant).

Learners follow a learning path, unlock lessons one by one, review finished
lessons in a revision zone and finish with a Boss essay. Progress can sync
across devices after signing in.

一个闯关式的韩语练习应用，内容对应首尔大学韩国语 1A 第 4、5 课：沿着学习地图逐关解锁、
在复习区巩固已完成的关卡，最后挑战 Boss 作文。登录后学习进度可在多台设备间同步。

## Features

-   Learning path with locked and unlocked lessons, plus a revision zone
-   Practice types: picture cards, multiple choice, word chips, typing,
    listening, context cloze, particle cloze, Q&A input, dialogue ordering,
    picture naming and a Boss essay with a character counter
-   Korean pronunciation through the browser's built-in speech (ko-KR)
-   Light and dark Solarized themes
-   Optional cloud progress sync with Supabase (email and password sign-in)

## Project layout

| Path                                                             | What it is                                               |
| ---------------------------------------------------------------- | -------------------------------------------------------- |
| `apps/librelingo-web/`                                           | The Next.js web app                                      |
| `courses/korean-from-english/`                                   | Course source (YAML and Markdown grammar notes)          |
| `apps/librelingo-web/src/courses/`                               | Course data exported to JSON, read by the app            |
| `apps/librelingo-web/src/data/korean-supplemental-challenges.ts` | Extra practice written in code (picture naming and more) |
| `src/librelingo_*`                                               | Python tools that turn the YAML course into JSON         |
| `supabase/migrations/`                                           | Database setup for cloud sync                            |
| `e2e-tests/`                                                     | Playwright end-to-end tests                              |
| `docs/`                                                          | Course format and cloud sync setup                       |

## Run it locally

Requires Node.js 22.

```bash
npm install
npm run web-dev
```

Then open <http://localhost:3000/en/courses/ko>.

## Edit the course

1. Edit the YAML files in `courses/korean-from-english/`. The format is
   described in [docs/courses](docs/courses/README.md).
2. Export the course to JSON (requires Python 3.9 and
   [PDM](https://pdm-project.org/)):

    ```bash
    pdm install
    npm run course:build -- korean-from-english
    ```

3. Commit both the YAML and the exported JSON.

## Cloud sync

Cloud sync is optional; without it, progress is kept in the browser. To turn
it on, create a Supabase project, run the SQL files in `supabase/migrations/`
and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
See [docs/cloud-sync.md](docs/cloud-sync.md) for the details.

## Checks

```bash
npm run lint
npm run type-check
npm run e2e:test
```

## Credits and license

KoreanGo is a modified version of [LibreLingo](https://github.com/LibreLingo/LibreLingo)
by Dániel Kántor and contributors, which is no longer maintained. Like
LibreLingo, it is licensed under the
[GNU Affero General Public License v3.0](LICENSE): if you run a modified
version as a public website, you must make its source code available to its
users.
