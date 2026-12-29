## What changed

- **Changed: the plugins staying in after a Fluxer update is now asked, once.** Fluxer updates often, and each update takes the plugins out. `Install in Fluxer.cmd` and `Open Fluxer with plugins.cmd` ask whether they should put themselves back from now on: Y or N. Until you answer Y it stays off. The switch in the aG menu → Settings is the same one.
- **Fixed: Fluxer could be opened while its update was still finishing.** `after-update.bat` now waits until Fluxer's update program is done, 40 seconds at most.
- Checked with all 25 plugins in the Fluxer desktop app of 28 December 2026.
