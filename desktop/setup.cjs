/* aGolden for Fluxer: puts the plugins into the Fluxer desktop app on Windows, or takes them out again. The .cmd files beside
 * it start it with Fluxer's own program, so nothing else has to be installed.
 *   install  copies this folder to <you>\aGolden\aGoldenForFluxer and puts the small start file into Fluxer
 *   again    puts only the start file back (a Fluxer update replaces Fluxer's folder and takes it out)
 *   keep     what you answered to "after each Fluxer update?": keep yes | keep no (the same switch as in the aG menu; off until then)
 *   remove   takes the start file out: Fluxer is as it was. Your settings stay
 * Fluxer's own files are never changed: its app.asar only gets another name while the start file is in.
 * With "ask" behind install or again, it also puts that question, once, if it was never answered.
 * Answers with a number: 0 done, 1 it didn't work, 3 Fluxer is open and has to be quit first, 4 done, and the question is on screen. */
"use strict";
const fs = (() => { try { return require("original-fs"); } catch (e) { return require("node:fs"); } })(), path = require("node:path"), os = require("node:os");
const MARK = "agolden-for-fluxer", HERE = path.dirname(__dirname), HOME = path.join(process.env.USERPROFILE || os.homedir(), "aGolden", "aGoldenForFluxer");
const RES = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "fluxer_desktop", "current", "resources");
const P = { asar: path.join(RES, "app.asar"), moved: path.join(RES, "_app.asar"), files: path.join(RES, "app.asar.unpacked"), link: path.join(RES, "_app.asar.unpacked"), app: path.join(RES, "app") };
// a link counts as there without following it
const there = (f) => { try { fs.lstatSync(f); return true; } catch (e) { return false; } };
const BUSY = /EBUSY|EPERM|EACCES/, OPEN = Object.assign(new Error("open"), { open: true });
const ours = () => { try { return JSON.parse(fs.readFileSync(path.join(P.app, "package.json"), "utf8")).agolden === MARK; } catch (e) { return false; } };

// the words, in this computer's language
let W = {}; try { const l = Intl.DateTimeFormat().resolvedOptions().locale, b = l.toLowerCase().split("-")[0], c = b === "zh" ? (/hant|tw|hk|mo/i.test(l) ? "zh-TW" : "zh-CN") : b === "pt" ? "pt-BR" : b; W = JSON.parse(fs.readFileSync(path.join(HERE, "extension", "lang", c + ".json"), "utf8")); } catch (e) { }
const T = (t) => W[t] || t, say = (t) => process.stdout.write(T(t) + "\n");

function check() {
    if (!there(P.asar) && !there(P.moved)) throw new Error(T("The Fluxer desktop app isn't on this computer."));
    if (there(P.app) && !ours()) throw new Error(T("Another add-on already changes how Fluxer starts, so nothing was changed."));
}
function put() {
    check(); fs.mkdirSync(P.app, { recursive: true });
    for (const n of ["index.cjs", "package.json"]) fs.writeFileSync(path.join(P.app, n), fs.readFileSync(path.join(HOME, "desktop", "app", n)));
    if (!there(P.asar)) return;                                   // it is in already
    if (there(P.files) && !there(P.link)) fs.symlinkSync(P.files, P.link, "junction");
    if (there(P.moved)) fs.rmSync(P.moved, { force: true });      // left from an older Fluxer: the new one counts
    try { fs.renameSync(P.asar, P.moved); } catch (e) { throw BUSY.test(e.code) ? OPEN : e; }
}
function copy() {
    if (path.resolve(HERE).toLowerCase() === path.resolve(HOME).toLowerCase()) return;
    fs.mkdirSync(HOME, { recursive: true });
    for (const n of ["extension", "desktop"]) { const to = path.join(HOME, n); fs.rmSync(to + ".new", { recursive: true, force: true }); fs.cpSync(path.join(HERE, n), to + ".new", { recursive: true }); fs.rmSync(to, { recursive: true, force: true }); fs.renameSync(to + ".new", to); }
    for (const n of fs.readdirSync(HERE)) if (/\.(cmd|html)$|^LICENSE$/.test(n)) fs.copyFileSync(path.join(HERE, n), path.join(HOME, n));
}
function out() {
    if (there(P.app) && !ours()) return check();
    if (!there(P.asar) && there(P.moved)) try { fs.renameSync(P.moved, P.asar); } catch (e) { throw BUSY.test(e.code) ? OPEN : e; }
    try { if (fs.lstatSync(P.link).isSymbolicLink()) fs.rmdirSync(P.link); } catch (e) { }      // only the link, never Fluxer's folder
    if (there(P.link) && !there(P.files)) fs.renameSync(P.link, P.files);      // put in by hand: Fluxer's folder itself got the other name
    fs.rmSync(P.app, { recursive: true, force: true });
}
// the aG menu's switch "Put the plugins back after a Fluxer update", in settings.json (main.cjs). A file that can't be read is left alone
const FILE = path.join(HOME, "settings.json"), KEY = "s:agolden-fluxer";
const settings = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) { return e.code === "ENOENT" ? {} : null; } };
const asked = () => { const s = settings(); return !s || typeof (s[KEY] || {}).putBack === "boolean"; };
function keep(yes) { const s = settings(); if (!s) return; s[KEY] = Object.assign({}, s[KEY], { putBack: yes }); fs.writeFileSync(FILE + ".new", JSON.stringify(s)); fs.renameSync(FILE + ".new", FILE); }
const what = process.argv[2]; let code = 0;
try {
    if (what === "install") { check(); copy(); put(); say("Done. Open Fluxer and press the gold aG button beside the message box."); }
    else if (what === "again") { if (!there(path.join(HOME, "desktop"))) { check(); copy(); } if (there(P.asar) || !there(P.app)) put(); }
    else if (what === "keep") { const yes = process.argv[3] === "yes"; keep(yes); say(yes ? "Yes, they will. You can change that in the aG menu, under Settings." : "No. After an update, open Fluxer with this file: Open Fluxer with plugins.cmd"); }
    else if (what === "remove") { out(); say("Taken out: Fluxer starts as it did before. Your settings are still in this folder:"); process.stdout.write(HOME + "\n"); }
    else throw new Error("install, again, keep or remove");
    if (process.argv[3] === "ask" && !asked()) { say("Should the plugins put themselves back after each Fluxer update? Press Y for yes or N for no."); code = 4; }
} catch (e) {
    code = e === OPEN ? 3 : 1;
    if (code === 3) say("Fluxer is open. Right-click its icon beside the clock, choose Quit, then press a key here."); else process.stdout.write(T("That didn't work:") + " " + e.message + "\n");
}
process.exitCode = code;
