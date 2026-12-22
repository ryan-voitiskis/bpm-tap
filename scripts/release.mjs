import release, {
  getLogger,
  resolveConfig,
  resolveEnvCi,
} from "@semantic-release/core"

const { env, stdout, stderr } = process
const context = {
  cwd: process.cwd(),
  env,
  envCi: resolveEnvCi(),
  logger: getLogger({ stdout, stderr }),
  stdout,
  stderr,
}

// Only publish from the main branch push job. Local runs are previews.
const dryRun =
  env.GITHUB_ACTIONS !== "true" ||
  env.GITHUB_EVENT_NAME !== "push" ||
  env.GITHUB_REF !== "refs/heads/main" ||
  process.argv.includes("--dry-run") ||
  env.npm_config_dry_run === "true"
const { options, plugins } = await resolveConfig(
  context,
  { dryRun },
  { buildPlugins: true },
)

await release({ context: { ...context, options }, plugins })
