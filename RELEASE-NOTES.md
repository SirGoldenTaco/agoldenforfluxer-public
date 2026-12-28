## What changed

- **New: the plugins go back in by themselves after a Fluxer update** (desktop app on Windows). Switch it on in the aG menu → Settings → Put the plugins back after a Fluxer update; it is off until you do. When Fluxer closes to update itself, `after-update.bat` waits until that is done, puts the plugins back and opens Fluxer again if you had pressed restart. It is plain text, nothing runs the rest of the time.
- **Fixed: Fluxer could fail to start on a slow connection.** The plugins could run a part of Fluxer before Fluxer itself had finished loading. They now wait until it is up.
