# Upwork Proposal Hook Generator

A tool that generates compelling opening hooks for Upwork proposals. Paste a job description and get AI-generated hook sentences optimized for Upwork's visible preview (~220 characters).

## Features

- **AI-Powered Hook Generation** — Uses Claude to generate 3 hooks per job description
- **6 Hook Categories** — Question, Pain Point, Result, Credibility, Curiosity, Direct
- **Iterative Refinement** — Binary comparison flow to pick and refine the best hook
- **Favorites** — Save your best hooks to localStorage for reuse
- **Model Selection** — Choose between Claude Opus 4.5, Sonnet 4, or Haiku 3.5

## Tech Stack

- Next.js 15 (App Router)
- TypeScript 5 (strict mode)
- React 19
- Tailwind CSS 4
- shadcn/ui components
- TanStack Query v5
- Anthropic Claude API

## Prerequisites

- Node.js 18+
- pnpm
- Anthropic API key

## Getting Started

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/upwork-proposal-hook.git
   cd upwork-proposal-hook
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your Anthropic API key:

   ```
   ANTHROPIC_API_KEY=your-api-key-here
   ```

4. **Run the development server**

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm test` | Run unit tests |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript type checking |

## Docker

You can also run the app with Docker:

```bash
docker compose up
```

Pass your API key via environment variable or docker-compose override.

## Project Structure

```
src/
├── app/                  # Next.js App Router (pages, API routes)
├── features/             # Feature modules (hook-generator, favorites)
├── components/ui/        # shadcn/ui primitives
├── hooks/                # Shared React hooks
└── lib/                  # Utilities and query client
```

## License

MIT
