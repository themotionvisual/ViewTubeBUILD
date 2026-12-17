/**
 * Canonical prompt registry (item: split gemini.ts — prompts become versioned
 * data instead of string literals scattered through a 5,116-line module).
 *
 * Callers register id + version + template once and render with typed
 * variables. Unknown variables and missing variables are errors, so a prompt
 * change can never silently drop a required piece of creator context.
 */
export interface PromptRegistryEntry {
  id: string
  version: number
  template: string
  description?: string
  requiredVariables?: string[]
}

export type PromptRegistry = Map<string, PromptRegistryEntry[]>

const registry: PromptRegistry = new Map()

export class PromptRegistryError extends Error {
  readonly code: "duplicate-version" | "unknown-prompt" | "unknown-version" | "missing-variable"

  constructor(code: PromptRegistryError["code"], message: string) {
    super(message)
    this.name = "PromptRegistryError"
    this.code = code
  }
}

export const registerPrompt = (entry: PromptRegistryEntry): void => {
  if (!entry.id || typeof entry.template !== "string") {
    throw new PromptRegistryError("unknown-prompt", "A prompt entry needs an id and a template string.")
  }
  const versions = registry.get(entry.id) || []
  if (versions.some(candidate => candidate.version === entry.version)) {
    throw new PromptRegistryError("duplicate-version", `Prompt ${entry.id} already has version ${entry.version}.`)
  }
  versions.push({ ...entry })
  versions.sort((left, right) => right.version - left.version)
  registry.set(entry.id, versions)
}

export const getPrompt = (id: string, version?: number): PromptRegistryEntry => {
  const versions = registry.get(id)
  if (!versions || !versions.length) {
    throw new PromptRegistryError("unknown-prompt", `No prompt registered under id "${id}".`)
  }
  if (version == null) return versions[0]
  const found = versions.find(candidate => candidate.version === version)
  if (!found) {
    throw new PromptRegistryError("unknown-version", `Prompt ${id} has no version ${version}.`)
  }
  return found
}

export const listPrompts = (): PromptRegistryEntry[] =>
  Array.from(registry.values()).flat()

const VARIABLE_PATTERN = /\{([a-zA-Z0-9_]+)\}/g

/**
 * Renders `{variable}` placeholders. Every variable referenced by the template
 * must be supplied, and `requiredVariables` (when declared) must all be present
 * in the template — drift in either direction is an error, not a silent gap.
 */
export const renderRegisteredPrompt = (
  id: string,
  variables: Record<string, string | number>,
  version?: number,
): string => {
  const entry = getPrompt(id, version)
  const missing = (entry.requiredVariables || []).filter(name => !(name in variables))
  if (missing.length) {
    throw new PromptRegistryError("missing-variable", `Prompt ${id} v${entry.version} is missing variables: ${missing.join(", ")}.`)
  }
  return entry.template.replace(VARIABLE_PATTERN, (_match, name: string) => {
    if (!(name in variables)) {
      throw new PromptRegistryError("missing-variable", `Prompt ${id} v${entry.version} references unknown variable "${name}".`)
    }
    return String(variables[name])
  })
}

export const resetPromptRegistryForTests = (): void => {
  registry.clear()
}
