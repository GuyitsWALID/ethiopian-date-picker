import {build} from "esbuild";
import {readFile, writeFile} from "node:fs/promises";
import {basename} from "node:path";

if (process.argv[2] === "demo") {
  const {metafile} = await build({
    entryPoints: ["demo/preview.tsx"],
    outdir: "site",
    entryNames: "[name]-[hash]",
    metafile: true,
    bundle: true,
    minify: true,
    jsx: "automatic",
    define: {"process.env.NODE_ENV": '"production"'},
  });
  const assets = Object.keys(metafile.outputs).map((file) => basename(file));
  const html = await readFile("demo/index.html", "utf8");
  const script = assets.find((file) => file.endsWith(".js"));
  const styles = assets.find((file) => file.endsWith(".css"));
  if (!script || !styles) throw new Error("Expected the demo build to emit JavaScript and CSS");
  await writeFile("site/index.html", html.replace("preview.js", script).replace("preview.css", styles));
} else {
  await build({
    entryPoints: ["src/EthiopianDatePicker.tsx", "src/picker.css"],
    outdir: "dist",
    bundle: true,
    format: "esm",
    jsx: "automatic",
    external: ["react"],
  });
}
