// @id hello
// @name Hello
// @version 1.0
// @author You
// @about An example to start from: a page in the aG menu, a setting and a right-click option.

// What it gives back is the plugin. Everything in it is optional.
const { React, Menu } = require("@agolden/api");

module.exports = {
    // shown under "Its settings"; ctx.settings.get("name") reads one
    settings: {
        loud: { type: "boolean", label: "Say it loudly", description: "In capital letters", default: false },
        name: { type: "string", label: "Who to greet", description: "", default: "world" },
    },
    // put in while it is on, taken out when it is switched off
    css: ".hello-box { padding: 12px; border-radius: 8px; border: 1px solid #e3b341; }",

    greeting(ctx) {
        const text = "Hello, " + ctx.settings.get("name") + "!";
        return ctx.settings.get("loud") ? text.toUpperCase() : text;
    },
    start(ctx) {
        // a line in the right-click menu of a message
        ctx.contextMenu("message", (items) => {
            items.push(React.createElement(Menu.Item, { id: "hello", label: "Say hello", action: () => ctx.toast(this.greeting(ctx)) }));
        });
    },
    // its own page in the aG menu: put in what you like
    page(box, ctx) {
        const line = document.createElement("div");
        line.className = "hello-box"; line.textContent = this.greeting(ctx);
        box.append(line);
    },
};
