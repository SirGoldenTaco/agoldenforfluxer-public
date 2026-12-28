/* aGolden for Fluxer: the Fluxer desktop app's start file, put in Fluxer's resources\app folder by setup.cjs or by hand, which also
 * renames Fluxer's app.asar to _app.asar so that Fluxer starts here. It adds the plugins and then starts Fluxer's own,
 * unchanged _app.asar. If anything goes wrong here, Fluxer starts without the plugins. */
"use strict";
const path = require("node:path"), fs = require("node:fs"), os = require("node:os"), { pathToFileURL } = require("node:url");
const electron = require("electron"), { app } = electron, asar = path.join(process.resourcesPath, "_app.asar");
let pkg = {}; try { pkg = JSON.parse(fs.readFileSync(path.join(asar, "package.json"), "utf8")) || {}; } catch (e) { }
// Fluxer finds its own files, name and version as if it had been started straight from app.asar
try { app.setAppPath(asar); if (pkg.version) app.setVersion(pkg.version); app.name = pkg.productName || pkg.name || app.name; } catch (e) { }
const home = path.join(process.env.USERPROFILE || os.homedir(), "aGolden", "aGoldenForFluxer");
try { const main = path.join(home, "desktop", "main.cjs"); if (fs.existsSync(main)) require(main).install(electron, home); }
catch (e) { try { fs.writeFileSync(path.join(home, "last-problem.txt"), new Date().toISOString() + " " + String((e && e.stack) || e) + "\n"); } catch (x) { } }
import(pathToFileURL(path.join(asar, pkg.main || "dist/main/index.js")).href);
