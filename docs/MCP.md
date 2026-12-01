# Portfolio Backend MCP Server

Full-access **Model Context Protocol (MCP)** server for the Saran R portfolio backend. Any MCP-compatible AI chat client (**Muse**, Claude, ChatGPT, Cursor, Windsurf, Antigravity) can inspect, add, update, or delete portfolio data directly from chat and immediately refresh the live website cache & real-time SSE stream.

---

## 1. Environment Setup

Add `MCP_API_KEY` (at least 24 random characters) to:
- `.env.local` for local development
- Vercel Project Settings -> Environment Variables for production (`https://technosaran.me/api/mcp`)

Example generation (Node.js):
```bash
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```

You can also generate a key and copy ready-to-use client configs inside `/admin` -> **Settings** -> **AI & Muse MCP Access**.

---

## 2. Connecting AI Clients

### Option A: Remote Streamable HTTP (Muse, Web AI Chat, Custom MCP)

- **Endpoint URL**: `https://technosaran.me/api/mcp` (or `http://localhost:3000/api/mcp` locally)
- **Authentication**:
  - Preferred: `Authorization: Bearer <MCP_API_KEY>` (or `x-api-key: <MCP_API_KEY>`)
  - URL-only clients (if the client has no custom headers field): `https://technosaran.me/api/mcp?token=<MCP_API_KEY>`

Example `mcpServers` JSON:
```json
{
  "mcpServers": {
    "saran-portfolio": {
      "type": "http",
      "url": "https://technosaran.me/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_MCP_API_KEY>"
      }
    }
  }
}
```

### Option B: Local Stdio (Cursor, Claude Desktop, Antigravity)

Runs directly against your configured `DATABASE_URL` from `.env.local` / `.env`:
```json
{
  "mcpServers": {
    "saran-portfolio-local": {
      "command": "npm",
      "args": ["run", "mcp", "--silent"],
      "cwd": "C:\\Users\\saran\\Desktop\\saran portfolio"
    }
  }
}
```

---

## 3. Available MCP Tools (Full Access)

| Category | Tools |
| :--- | :--- |
| **Overview** | `get_portfolio_overview` |
| **Profile** | `get_profile`, `update_profile` |
| **Projects** | `list_projects`, `add_project`, `update_project`, `delete_project` |
| **Skills** | `list_skills`, `add_skill`, `add_skills_bulk`, `update_skill`, `delete_skill` |
| **Experience** | `list_experience`, `add_experience`, `update_experience`, `delete_experience` |
| **Certificates** | `list_certificates`, `add_certificate`, `update_certificate`, `delete_certificate` |
| **Messages** | `list_messages`, `add_message`, `delete_message` |
| **One-Click Batch** | `sync_portfolio_batch` |

### Resources & Prompts
- `portfolio://summary` — Live JSON snapshot of profile, projects, experience, skills, and certificates
- `portfolio://schema` — Skill category conventions and deduplication rules
- `add-portfolio-details` — Prompt template for turning pasted chat notes/resumes into saved DB records

---

## 4. Example Chat Commands

- *"Add a project called NeuralNote using Next.js, TypeScript, and Neon Postgres with GitHub URL https://github.com/technosaran/neuralnote"*
- *"Add Docker, Kubernetes, and Redis under AI/ML & Cloud and Databases & Developer Tools"*
- *"Add my AWS Certified Cloud Practitioner certificate issued Jan 2026 with credential ID ABC-123"*
- *"Here is my updated internship description—update my portfolio in one go"*
