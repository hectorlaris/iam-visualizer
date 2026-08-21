# iam-visualizer

Paste an AWS IAM policy, see exactly what it grants — and get plain-English
findings for wildcards, missing `Condition` blocks, and privilege-escalation
paths like unconditioned `iam:PassRole`.

An integrated AI agent (powered by Amazon Bedrock) can answer questions
about your policy, suggest fixes, and generate safer alternatives — all
within the same interface.

**Live:** https://yousafkhamza.github.io/iam-visualizer/

---

## Demo

[![IAM Visualizer with AI Agent](docs/iam-visualizer-with-agent.jpg)](https://www.youtube.com/watch?v=LzsM4pcb9hg)

▶️ [Watch the full demo on YouTube](https://www.youtube.com/watch?v=LzsM4pcb9hg)

---

## Why

IAM policies are easy to write and hard to read back. A policy that looks
fine in a code review — `Action: "s3:*"`, `Resource: "*"` — hides how much
access it actually grants until someone traces it by hand. This renders the
policy as statement cards with color-coded risk, so the blast radius is
obvious at a glance.

## Features

- **Visual policy analysis** — statement cards with color-coded risk levels
- **Risk detection** — wildcards, sensitive actions, missing conditions
- **AI chat agent** — ask questions, get remediation suggestions, generate
  least-privilege policies via natural language
- **Sample policies** — load built-in examples for quick exploration
- **Client-side parsing** — no policy JSON leaves the browser (the AI agent
  sends context only to your own Bedrock endpoint)

## What it flags

| Pattern | Level |
|---------|-------|
| Full wildcard action + wildcard resource (`"*"` / `"*"`) | 🔴 High risk |
| Wildcard action (`service:*`) or wildcard resource with no scoping | 🟡 Review |
| Sensitive actions without `Condition` (`iam:PassRole`, `iam:CreateAccessKey`, `sts:AssumeRole`, `kms:Decrypt`, …) | 🟡 Review / 🔴 High risk |
| `iam:PassRole` with no condition | 🔴 High risk |
| Scoped actions/resources or present `Condition` block | 🟢 Looks scoped |

The rule set lives in `src/lib/analyze.ts` — it's intentionally small and
readable rather than exhaustive; PRs adding rules are welcome.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite 5 |
| Styling | Tailwind CSS 3, inline styles with custom theme |
| AI Agent | Amazon Bedrock (Nova Lite) via local proxy |
| Testing | Vitest, Testing Library, fast-check (property-based) |
| CI/CD | GitHub Actions → GitHub Pages |

## Project structure

```
iam-visualizer/
├── src/
│   ├── components/
│   │   ├── chat/           # AI agent chat panel
│   │   ├── AgentSettings.tsx
│   │   ├── Footer.tsx
│   │   ├── Primitives.tsx
│   │   └── StatementCard.tsx
│   ├── context/
│   │   └── PolicyContext.tsx  # Shared policy state
│   ├── hooks/
│   │   └── useConversation.ts
│   ├── lib/
│   │   ├── agent-config.ts   # LLM endpoint configuration
│   │   ├── agent-service.ts  # Agent orchestration
│   │   ├── agent-types.ts    # Type definitions
│   │   ├── analyze.ts        # Policy risk analysis engine
│   │   ├── context-builder.ts
│   │   ├── is-complete-policy.ts
│   │   ├── llm-adapter.ts    # OpenAI-compatible API adapter
│   │   ├── parse-code-blocks.ts
│   │   ├── samples.ts        # Built-in sample policies
│   │   ├── should-collapse.ts
│   │   └── theme.ts          # Color tokens
│   ├── __tests__/            # Unit and property-based tests
│   ├── App.tsx
│   └── main.tsx
├── proxy/                    # Bedrock proxy server
│   ├── server.js
│   └── package.json
├── public/
├── .github/workflows/
│   └── deploy.yml            # GitHub Pages deploy
├── index.html
├── package.json
├── vite.config.ts
├── vitest.config.ts
└── tsconfig.json
```

## Run locally

```bash
# Install dependencies
npm install

# Start the dev server (frontend only — no AI agent)
npm run dev
```

The app opens at `http://localhost:5173/iam-visualizer/`. Policy analysis
works without the proxy; the AI agent button appears but requires the proxy
running separately.

## AI agent setup (optional)

The chat agent uses Amazon Bedrock (Nova Lite model) through a local Express
proxy that exposes an OpenAI-compatible endpoint.

### Prerequisites

- AWS CLI configured with credentials that have `bedrock:InvokeModel`
  permission in `us-east-1`
- Node.js 18+

### Start the proxy

```bash
cd proxy
npm install
npm start
```

The proxy runs at `http://localhost:3001` and forwards requests to
Bedrock's `ConverseCommand` API. No API key is needed — it uses your local
AWS credentials.

### Configure the agent

Click the **Agent** button in the top-right corner of the app. The default
configuration connects to `http://localhost:3001/v1/chat/completions`. You
can change the endpoint, model, temperature, and timeout in the settings
gear icon within the chat panel.

| Setting | Default |
|---------|---------|
| Endpoint | `http://localhost:3001/v1/chat/completions` |
| Model | `amazon.nova-lite-v1:0` |
| Temperature | 0.3 |
| Max tokens | 2048 |
| Timeout | 30 s |

### Using a different LLM

The frontend speaks the OpenAI chat completions format. Point the endpoint
at any compatible API (OpenAI, Anthropic via adapter, Ollama, LM Studio,
etc.) and set the appropriate API key in settings.

## Testing

```bash
# Run all tests (single pass)
npm test

# Run tests in watch mode
npx vitest
```

Tests use Vitest with jsdom for DOM simulation and `fast-check` for
property-based testing of the policy analysis logic.

## Build for production

```bash
npm run build
```

Output goes to `dist/`. Preview the build locally:

```bash
npm run preview
```

## Deploy

Push to `main` — `.github/workflows/deploy.yml` builds and publishes to
GitHub Pages automatically.

**First-time setup:** in the repo's **Settings → Pages**, set Source to
"GitHub Actions".

If you fork this under a different repo name, update `base` in
`vite.config.ts` to match:

```ts
export default defineConfig({
  plugins: [react()],
  base: "/your-repo-name/",
});
```

## Contributing

1. Fork the repo and create a feature branch
2. Make your changes
3. Run `npm test` to confirm nothing breaks
4. Open a pull request

### Adding analysis rules

The analysis engine (`src/lib/analyze.ts`) is designed to be extended.
To add a new rule:

1. Identify the pattern (action, resource, condition combination)
2. Add detection logic inside `analyzeStatement()`
3. Push a `Finding` with appropriate `level` and `msg`
4. Add a property-based test in `src/__tests__/lib/`

## License

MIT
