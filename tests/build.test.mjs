import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { URL } from "node:url"
import { gzipSync } from "node:zlib"

const html = readFileSync(
  new URL("../dist/index.html", import.meta.url),
  "utf8",
)

test("the dial needs only the HTML response", () => {
  assert.match(html, /<script\b[^>]*type="module"[^>]*>\s*[^<\s]/)
  assert.match(html, /<style\b[^>]*>[^<]*data:font\/woff2;base64,/)
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"/)
})

test("the initial page stays below 8 KiB gzipped", () => {
  const bytes = gzipSync(html).byteLength
  assert.ok(bytes < 8 * 1024, `Compressed HTML is ${bytes} bytes`)
})
