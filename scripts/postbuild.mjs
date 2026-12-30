import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const dist = join(process.cwd(), "dist");

function walk(dir, files = []) {
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) {
			walk(full, files);
		} else {
			files.push(full);
		}
	}
	return files;
}

if (!existsSync(dist)) {
	throw new Error("dist/ not found. Run astro build first.");
}

const sitemapSource = existsSync(join(dist, "sitemap-0.xml"))
	? join(dist, "sitemap-0.xml")
	: join(dist, "sitemap-index.xml");

if (existsSync(sitemapSource)) {
	copyFileSync(sitemapSource, join(dist, "sitemap.xml"));
}

for (const file of walk(dist)) {
	if (!file.endsWith(".html")) continue;
	const rel = relative(dist, file);
	if (rel === "index.html" || rel === "404.html") continue;
	if (rel.endsWith("/index.html")) continue;

	const clean = rel.slice(0, -5);
	const target = join(dist, clean, "index.html");
	mkdirSync(dirname(target), { recursive: true });
	copyFileSync(file, target);
}

console.log("Postbuild: wrote sitemap.xml and trailing-slash HTML copies.");
