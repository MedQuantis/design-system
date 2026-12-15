import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const readJson = (path) => JSON.parse(read(path));

const PLUGIN_JSON = "plugins/medquantis-design-system/.claude-plugin/plugin.json";
const MARKETPLACE_JSON = ".claude-plugin/marketplace.json";
const SKILL_MD = "plugins/medquantis-design-system/skills/medquantis-design-system/SKILL.md";
const RELEASE_YML = ".github/workflows/release.yml";

const config = () => readJson("release-please-config.json");
const rootPackage = () => config().packages?.["."];
const manifestVersion = () => readJson(".release-please-manifest.json")["."];

// Jobs of a workflow, keyed by id; the body is every line indented under the job.
const jobs = (text) => {
  const block = text.split(/^jobs:\n/m)[1] ?? "";
  return Object.fromEntries(
    block
      .split(/^(?= {2}[\w-]+:\s*$)/m)
      .filter((chunk) => /^ {2}[\w-]+:/.test(chunk))
      .map((chunk) => [chunk.match(/^ {2}([\w-]+):/)[1], chunk]),
  );
};
// Permission lines of a job, without their explanatory comments.
const jobPermissions = (job) => (job.match(/^ {4}permissions:\n((?: {6}.*\n)*)/m)?.[1] ?? "").replace(/ *#.*$/gm, "");

test("release-please manages the root package as an npm package tagged vX.Y.Z (semver, ADR-0002)", () => {
  assert.ok(existsSync(join(root, "release-please-config.json")), "release-please-config.json is missing");
  const data = config();
  assert.equal(data.$schema, "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json");
  const pkg = rootPackage();
  assert.ok(pkg, "no package at the repository root");
  assert.equal(pkg["release-type"], "node");
  assert.equal(pkg["include-component-in-tag"], false, "tags must read v1.0.0, not design-system-v1.0.0");
  assert.equal(pkg["changelog-path"], "CHANGELOG.md");
});

// The root package's tag has no component (v1.7.0), so release-please gives it the component ''
// when it reads a merged release PR whose body names packages, yet it wants the component
// design-system on the branch of a single-package release PR. A shared release branch carries no
// component, so a release of the root package alone could never be tagged (1.7.0, #104). One
// release PR per package names each branch after its package, which satisfies the single-package check.
test("each package gets its own release PR, so a release of the root package alone is tagged", () => {
  assert.equal(config()["separate-pull-requests"], true);
});

test("the manifest carries package.json's version, and the first release is forced to 1.0.0 only until it exists", () => {
  const version = manifestVersion();
  assert.equal(version, readJson("package.json").version);
  const releaseAs = rootPackage()?.["release-as"];
  // release-as pins every release PR to one version, so it must go once v1.0.0 is out.
  if (releaseAs !== undefined) {
    assert.equal(releaseAs, "1.0.0");
    assert.ok(["0.0.0", "1.0.0"].includes(version), `release-as 1.0.0 is still set at ${version}: remove it`);
  }
  if (version === "0.0.0") assert.equal(releaseAs, "1.0.0", "the first public release must be 1.0.0");
});

test("release-please bumps the plugin, the marketplace and the skill together with package.json", () => {
  const extra = rootPackage()?.["extra-files"] ?? [];
  const entry = (path) => extra.find((file) => (typeof file === "string" ? file : file.path) === path);
  for (const path of [PLUGIN_JSON, MARKETPLACE_JSON]) {
    assert.deepEqual(entry(path), { type: "json", path, jsonpath: "$.version" }, `${path} is not bumped`);
  }
  assert.deepEqual(entry(SKILL_MD), { type: "generic", path: SKILL_MD }, "SKILL.md is not bumped");

  const version = readJson("package.json").version;
  assert.equal(readJson(PLUGIN_JSON).version, version);
  assert.equal(readJson(MARKETPLACE_JSON).version, version);
  // The generic updater rewrites the version inside the marker block only.
  const block = read(SKILL_MD).match(/^ {2}# x-release-please-start-version\n([\s\S]*?)\n {2}# x-release-please-end$/m);
  assert.ok(block, "SKILL.md has no x-release-please-start-version block");
  assert.equal(block[1], `  version: "${version}"`);
});

test("release workflow: release-please on main, then a full check, then publish only when a release was created", () => {
  assert.ok(existsSync(join(root, RELEASE_YML)), `${RELEASE_YML} is missing`);
  const text = read(RELEASE_YML);
  assert.match(text, /^on:\n {2}push:\n {4}branches: \[main\]\n/m);
  assert.doesNotMatch(text, /pull_request/);
  assert.match(text, /^permissions: \{\}$/m, "top-level permissions must be empty; each job asks for its own");
  const { "release-please": release, check, publish } = jobs(text);
  assert.ok(release && check && publish, "jobs release-please, check and publish are required");

  assert.match(release, /uses:\s*googleapis\/release-please-action@[0-9a-f]{40}/);
  assert.match(release, /release_created: \$\{\{ steps\.\w+\.outputs\.release_created \}\}/);
  assert.match(jobPermissions(release), /contents: write/);
  assert.match(jobPermissions(release), /pull-requests: write/);

  for (const [name, job] of [["check", check], ["publish", publish]]) {
    assert.match(job, /needs\.release-please\.outputs\.release_created == 'true'/, `${name} must run only when a release was created`);
  }
  assert.match(publish, /needs: \[release-please, check\]/, "publish must wait for the check job");
});

test("the release check runs the confidentiality scan with the real deny-list before anything is packed", () => {
  const { check } = jobs(read(RELEASE_YML));
  assert.equal(jobPermissions(check).trim(), "contents: read");
  assert.match(check, /\$\{\{\s*secrets\.MQ_DENYLIST_TOKEN\s*\}\}/);
  assert.match(check, /MQ_DENYLIST=\$\{?RUNNER_TEMP\}?\//);
  const make = check.search(/^\s+(?:-\s+)?run:\s*make check\s*$/m);
  const pack = check.search(/npm pack --ignore-scripts/);
  assert.ok(make !== -1 && pack > make, "make check must run, then npm pack");
  assert.match(check, /uses:\s*actions\/upload-artifact@/);
});

test("publish uses npm trusted publishing (OIDC) with provenance, no token, and runs no dependency code", () => {
  const text = read(RELEASE_YML);
  const { publish } = jobs(text);
  const permissions = jobPermissions(publish).trim().split("\n").map((line) => line.trim()).sort();
  assert.deepEqual(permissions, ["contents: read", "id-token: write"]);
  assert.match(publish, /uses:\s*actions\/download-artifact@/);
  assert.match(publish, /npm publish .*--provenance/);
  assert.match(publish, /--ignore-scripts/);
  assert.doesNotMatch(publish, /\bmake\b|npm ci|npm install/, "publish must not install or build: it publishes the checked tarball");
  // Trusted publishing needs npm 11.5.1 or later; the job checks the CLI before publishing.
  assert.match(publish, /11\.5\.1/);
  assert.doesNotMatch(text, /NPM_TOKEN|NODE_AUTH_TOKEN|secrets: inherit/);
  for (const checkout of text.matchAll(/uses:\s*actions\/checkout@.*\n((?: {8,}.*\n)*)/g)) {
    assert.match(checkout[1], /persist-credentials: false/);
  }
});

test("the root release-please entry keeps its tag format and gains no component", () => {
  const pkg = rootPackage();
  assert.equal(pkg["include-component-in-tag"], false, "core tags stay vX.Y.Z");
  assert.equal(pkg.component, undefined, "the root entry has no component");
  assert.equal(pkg["package-name"], "@medquantis/design-system");
  assert.equal(pkg["changelog-path"], "CHANGELOG.md");
});

const UI = "packages/ui";
const uiEntry = () => config().packages?.[UI];

test("release-please tracks @medquantis/ui as its own component tagged ui-vX.Y.Z, and a ui commit never releases the core", () => {
  const ui = uiEntry();
  assert.ok(ui, "no packages/ui entry");
  assert.equal(ui["release-type"], "node");
  assert.equal(ui["package-name"], "@medquantis/ui");
  assert.equal(ui.component, "ui");
  assert.equal(ui["include-component-in-tag"], true, "tags must read ui-v0.1.0");
  assert.equal(ui["changelog-path"], "CHANGELOG.md", "its own changelog, relative to packages/ui");
  assert.deepEqual(rootPackage()["exclude-paths"], [UI]);
  // With no ui-v* tag yet, release-please starts from initial-version (1.0.0 by default), never
  // from the manifest's 0.0.0; the package stays on 0.x (ADR-0009 §Package rules), where a
  // breaking change bumps the minor.
  assert.equal(ui["initial-version"], "0.1.0", "the first release must be 0.1.0, not 1.0.0");
  assert.equal(ui["bump-minor-pre-major"], true, "on 0.x a breaking change bumps the minor");
  const version = readJson(".release-please-manifest.json")[UI];
  assert.equal(readJson(`${UI}/package.json`).version, version, "package.json follows the manifest");
  assert.match(version, /^0\./, "the package stays on 0.x");
  for (const entry of Object.values(config().packages)) assert.equal(entry["release-as"], undefined, "no release-as pins");
  assert.equal(Object.keys(config().packages).length, 2);
});

test("release workflow: the core and the ui outputs are read separately, each package is checked, packed and published from its own jobs", () => {
  const text = read(RELEASE_YML);
  const all = jobs(text);
  const { "release-please": release, check, publish } = all;
  const { "ui-check": uiCheck, "ui-publish": uiPublish } = all;
  assert.ok(uiCheck && uiPublish, "jobs ui-check and ui-publish are required");

  assert.match(release, /release_created: \$\{\{ steps\.\w+\.outputs\.release_created \}\}/);
  assert.match(release, /ui_release_created: \$\{\{ steps\.\w+\.outputs\['packages\/ui--release_created'\] \}\}/);
  assert.match(release, /ui_tag_name: \$\{\{ steps\.\w+\.outputs\['packages\/ui--tag_name'\] \}\}/);

  // The core jobs still pack the root tarball and ignore the ui release.
  assert.match(check, /npm pack --ignore-scripts/);
  assert.doesNotMatch(check + publish, /packages\/ui|ui_release_created|ui_tag_name/);

  assert.match(uiCheck, /needs\.release-please\.outputs\.ui_release_created == 'true'/);
  assert.match(uiCheck, /ref: \$\{\{ needs\.release-please\.outputs\.ui_tag_name \}\}/);
  assert.equal(jobPermissions(uiCheck).trim(), "contents: read");
  assert.match(uiCheck, /\$\{\{\s*secrets\.MQ_DENYLIST_TOKEN\s*\}\}/);
  const make = uiCheck.search(/^\s+(?:-\s+)?run:\s*make check\s*$/m);
  const pack = uiCheck.search(/npm pack --workspace packages\/ui --ignore-scripts/);
  assert.ok(make !== -1 && pack > make, "make check must run, then the workspace pack");
  assert.match(uiCheck, /name: npm-package-ui\b/, "its own artifact name");
  assert.match(uiCheck, /uses:\s*actions\/upload-artifact@/);

  assert.match(uiPublish, /needs: \[release-please, ui-check\]/);
  assert.match(uiPublish, /needs\.release-please\.outputs\.ui_release_created == 'true'/);
  assert.match(uiPublish, /name: npm-package-ui\b/);
  const permissions = jobPermissions(uiPublish).trim().split("\n").map((line) => line.trim()).sort();
  assert.deepEqual(permissions, ["contents: read", "id-token: write"]);
  assert.match(uiPublish, /npm publish .*--provenance/);
  assert.match(uiPublish, /--ignore-scripts/);
  assert.doesNotMatch(uiPublish, /\bmake\b|npm ci|npm install/);
  assert.match(uiPublish, /11\.5\.1/);
});

test("dependabot moves the Nuxt toolchain in one npm pull request", () => {
  const text = read(".github/dependabot.yml");
  const npm = text.split(/^ {2}- package-ecosystem: /m).find((block) => block.startsWith("npm"));
  const group = npm?.match(/^ {4}groups:\n {6}nuxt:\n {8}patterns:\n((?: {10}- .*\n?)*)/m);
  assert.ok(group, "the npm entry has no nuxt group");
  const patterns = group[1].split("\n").filter(Boolean).map((line) => line.replace(/^ +- /, "").replace(/^["']|["']$/g, ""));
  assert.deepEqual(patterns.sort(), ["@nuxt/*", "@tailwindcss/*", "nuxt", "reka-ui", "tailwindcss", "vue"]);
});
