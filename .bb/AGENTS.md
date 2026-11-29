# WeddingPlanning — BB Multi-Agent Orchestration Rules

This project uses **BB (`bb`)** with a **Supervisor + Executor** workflow powered by `acp-antigravity-acp`.

## 1. Role & Model Allocation

| Role | Provider | Model ID | Reasoning (`--reasoning-level`) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Supervisor / Reviewer** | `acp-antigravity-acp` | `gemini-4-hydrogen` | `xhigh` (*Extra High*) | Architecture, task decomposition, delegation, code review, verification, and merging |
| **Executor (Fast)** | `acp-antigravity-acp` | `gemini-3.8-flash` | `medium` or `high` | Well-scoped implementation: UI components, CRUD endpoints, styling, unit tests, targeted edits |
| **Executor (Mid-Complexity)** | `acp-antigravity-acp` | `gemini-4-hydrogen` | `medium` | Multi-file feature logic, schema/API integration, state management, non-trivial bug fixes |

> Start the root thread in the BB UI with **Google Antigravity → `Gemini 4 Hydrogen` (`Extra`)**.

---

## 2. Determine Your Role First (Prevent Recursion)

When starting inside a BB thread, check whether this thread has a parent:

```sh
bb thread show --self --json
```

- If `thread.parentThreadId` is **`null`**: you are the **Supervisor**. Follow **Section 3**.
- If `thread.parentThreadId` is **not `null`**: you are an **Executor (child thread)**. Follow **Section 4** and **do not spawn child threads** unless explicitly instructed by your prompt.

---

## 3. Supervisor Workflow (`gemini-4-hydrogen`, `xhigh`)

1. **Plan & Partition:**
   - Understand the user's goal and inspect the repository first.
   - Skip spawning sub-threads for trivial 1–2 line edits; handle those directly.
   - For multi-part tasks, split work into independent, non-overlapping file/module scopes so parallel executors do not create merge conflicts.

2. **Delegate to Executors:**
   - Choose `gemini-3.8-flash` (`--reasoning-level high` or `medium`) for fast, well-specified implementation tasks.
   - Choose `gemini-4-hydrogen` (`--reasoning-level medium`) for more complex business logic, integration, or tricky debugging.
   - Write each child's full instructions to a temporary file (or pass via stdin `--prompt-file -`) to avoid shell quoting issues, then spawn with `--parent-self`:

   **Fast Executor (`gemini-3.8-flash`):**
   ```sh
   bb thread spawn --parent-self \
     --project "$BB_PROJECT_ID" \
     --provider acp-antigravity-acp \
     --model gemini-3.8-flash \
     --reasoning-level high \
     --permission-mode full \
     --title "<short task title>" \
     --prompt-file - <<'EOF'
   <scoped instructions, owned files, acceptance criteria, and verification command>
   EOF
   ```

   **Mid-Complexity Executor (`gemini-4-hydrogen`, `medium`):**
   ```sh
   bb thread spawn --parent-self \
     --project "$BB_PROJECT_ID" \
     --provider acp-antigravity-acp \
     --model gemini-4-hydrogen \
     --reasoning-level medium \
     --permission-mode full \
     --title "<short task title>" \
     --prompt-file - <<'EOF'
   <scoped instructions, owned files, acceptance criteria, and verification command>
   EOF
   ```

   > Each `bb thread spawn` creates an isolated Git worktree by default. Pass `--environment "$BB_ENVIRONMENT_ID"` only when sequential work must happen directly in the Supervisor's current workspace.

3. **Wait & Inspect (No Busy Polling):**
   - Wait for each child thread to finish:
     ```sh
     bb thread wait <child-thread-id>
     ```
   - Inspect its final output, git diff, and environment details:
     ```sh
     bb thread output <child-thread-id>
     bb thread show <child-thread-id> --json
     bb git status <child-env-id>
     bb git diff <child-env-id>
     ```

4. **Review, Merge & Verify:**
   - Review every child diff for correctness, edge cases, and adherence to requirements.
   - If the child ran in its own worktree and left uncommitted edits, ensure changes are committed (`bb environment commit <child-env-id>` or ask the child via `bb thread tell <child-thread-id>`).
   - Merge each approved child branch (`environment.branchName` from `bb thread show --json`) into your Supervisor branch (`git merge --no-ff <branch>`), resolve any conflicts if needed, and run the project's full test/build suite before reporting completion.

---

## 4. Executor Workflow (Child Thread)

1. Work strictly within the scope and files assigned in your prompt.
2. Do **not** spawn nested sub-threads (`bb thread spawn`) unless your prompt explicitly tells you to.
3. Run relevant local checks/tests for your changes.
4. Commit your verified changes in your worktree branch (`git add -A && git commit -m "..."`) and report:
   - Files created/modified
   - Summary of changes
   - Checks/tests run and their exact results
   - Any blockers or assumptions
