import {build} from "esbuild";
import {copyFile} from "node:fs/promises";

if (process.argv[2] === "demo") {
  await build({
    entryPoints: ["demo/preview.tsx"],
    outdir: "site",
    bundle: true,
    minify: true,
    jsx: "automatic",
    define: {"process.env.NODE_ENV": '"production"'},
  });
  await copyFile("demo/index.html", "site/index.html");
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
