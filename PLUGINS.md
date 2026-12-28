# Making your own plugin

A plugin for aGolden for Fluxer is one `.js` file. It works the same in the Fluxer desktop app and in a browser.

## Try the example first

1. In Fluxer: aG menu → **Plugin store** → **Your own plugins…**
2. Press **Save an example to start from**. You get `hello.js`: a page in the menu, two settings and a right-click option.
3. Press **Add a plugin file…**, choose it, look at it and press **Add**. In a browser, switch on **Allow user scripts** for the extension first (the page shows where).
4. Reload Fluxer, open the plugin store and switch **Hello** on.

To change it: edit the file, add it again (it replaces the old one) and reload Fluxer.

## The file

The first lines say what it is. `@id` (small letters, numbers and `-`), `@name` and `@version` are needed.

```js
// @id night
// @name Night colours
// @version 1.0
// @author You
// @about Makes Fluxer a little darker.

module.exports = {
    settings: {
        light: { type: "number", label: "Brightness", description: "From 0.3 to 1", default: 0.85, min: 0.3, max: 1 },
    },
    start(ctx) {
        const set = () => { document.documentElement.style.filter = "brightness(" + ctx.settings.get("light") + ")"; };
        set();
        ctx.setInterval(set, 2000);
        ctx.onDispose(() => { document.documentElement.style.filter = ""; });
    },
};
```

What `module.exports` can have (all of it is optional):

| | |
|---|---|
| `settings` | Its options, shown under **Its settings**. Types: `"boolean"` (a switch), `"string"` (a text), `"number"`, and `"select"` with `options: [{ label, value }]`. Each has a `label`, a `description` and a `default`. |
| `css` | Styles, there while the plugin is on. |
| `start(ctx)` | Runs when it is switched on, and when Fluxer opens with it on. |
| `stop(ctx)` | Runs when it is switched off. |
| `page(box, ctx)` | Its own page in the aG menu: put your elements in `box`. |
| `icon` | The menu's picture for it, as SVG text. |

## What `ctx` can do

| | |
|---|---|
| `ctx.settings.get(name)`, `ctx.settings.set(name, value)` | Read and keep a value. It doesn't have to be one of `settings`. |
| `ctx.toast(text)` | A short message on the screen. |
| `ctx.contextMenu(where, (items, props) => …)` | Add to a right-click menu. `where` is `"message"`, `"user-context"`, `"channel-context"` or `"guild-context"`; `props` says what was clicked. |
| `ctx.setTimeout`, `ctx.setInterval` | Like the usual ones, and stopped for you when the plugin is switched off. |
| `ctx.onDispose(fn)` | Runs when it is switched off: put back what you changed. |
| `ctx.logger.info(…)` | Writes to the browser's console (F12). |

`require("@agolden/api")` gives `React` and `Menu`, for right-click options:

```js
const { React, Menu } = require("@agolden/api");
items.push(React.createElement(Menu.Item, { id: "my-option", label: "My option", action: () => ctx.toast("Hello") }));
```

There is more in `extension/core/compat.js`, but only what is on this page is meant to stay the same.

## Good to know

- Your code runs in Fluxer's page. It can use what that page can, and go online where Fluxer's page may. The switches under **Where it may go online** are for the plugins that come with aGolden for Fluxer, not for yours.
- A plugin you add starts switched off, and **Remove** takes its file and its settings away.
- A mistake in the code: the desktop app says in which line when you add the file. In a browser, press F12 and look at the console.
- A backup (**Settings** → **Back up and restore**) has your plugins' settings, not their files. Keep the files.
- Sharing it: send the `.js` file. Whoever adds it sees its code first and should know they can trust you.
