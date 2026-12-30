# Doop for Cursor

Create a screen with your team on [Doop](https://doop.design), review the rendered design, then ask Cursor to implement a frame in your project. The plugin connects to Doop Cloud. It needs a Doop account and a Cursor agent. The plugin is free and works with [Doop's free plan](https://doop.design/pricing). Your Cursor usage limits still apply.

**Before connecting**, review [what gets access](#what-gets-access). Every frame has its own image URL. Anyone with that URL can see the latest design without signing in.

## Try it locally

Use a clean copy of the [official plugin repository](https://github.com/doop-design/doop-cursor-plugin) for Cursor desktop or Grok Build. This plugin is not yet listed on the Marketplace.

```sh
git clone https://github.com/doop-design/doop-cursor-plugin.git && cd doop-cursor-plugin
```

1. Check for other Doop connections in Cursor. Disable duplicate manual, team or extension connections and any earlier Doop plugin before testing. If your organization manages these settings, check with your administrator.
2. Review the [manifest](.cursor-plugin/plugin.json), [MCP configuration](mcp.json) and [two skills](skills). Verify the only server URL is `https://doop.design/mcp`. On macOS or Linux, run the following command from the clean repository root. Stop on any error. This copies the hidden manifest and the files needed by Cursor. It leaves an existing installation alone.

   ```sh
   (
     set -e
     plugins="$HOME/.cursor/plugins"
     target="$plugins/local/doop"
     mkdir -p "$plugins/local"
     if [ -e "$target" ] || [ -L "$target" ]; then
       echo "Doop is already installed" >&2
       exit 1
     fi
     stage=$(mktemp -d "$plugins/doop-install.XXXXXXXX")
     mkdir "$stage/doop"
     cp -R .cursor-plugin assets skills mcp.json README.md SECURITY.md LICENSE "$stage/doop/"
     mv -n "$stage/doop" "$plugins/local/"
     rmdir "$stage"
   )
   ```

3. Run **Developer: Reload Window**. In Grok Build 3.36.19, open **Customize → Plugins → Doop**. Check for two skills and a single Doop server. In Cursor 3.0.13, use **Cursor Settings → Plugins → Doop** and **Tools & MCPs**. Local imports must be allowed by your organization.
4. Click **Sign In** beside Doop. Grok Build may require a fresh connection and show **Connect Cursor?** in the browser. Review the account and access on doop.design. If the agent cannot see the endpoint, verify it in Cursor and confirm the URL in chat. Decline requests to search local settings or paste configuration files. Keep tool approvals on. Long arguments can be truncated in the approval prompt. Skip any call whose target or effect is unclear. Stop the agent if it keeps requesting tools. To edit just one instance of a shared component, verify that the change applies locally before approving it. No API key or runtime installation is needed.

To upgrade, clone into a new, empty working directory using the first command. Check the version in the new manifest. Move the old installed `doop` folder outside the local plugin directory and repeat steps 1–4 from the fresh clone. Keep your backup until **Customize** shows the new version and a single connected provider.

## Try a design

Start in a disposable canvas. Verify the destination in Doop first, especially if you need a private canvas. A workspace policy can redirect new canvases. If the workspace or folder is missing from the response, open the canvas link and verify the destination before continuing. You can decline requests to list unrelated canvases. Type `/doop` to find `/doop-design` and `/doop-implement`. Once the agent returns the link, open it to see the live design. Cursor can inspect a screenshot even if your chat doesn't display the image.

> Create a new Doop canvas called Coffee Demo. Design a 1120 × 620 coffee subscription hero with a cream background and an orange accent. Check the result and link to the frame.

> In that same Doop frame, change only the headline to “Coffee, unrushed.” Check the spacing.

> Preview that Doop frame. Tell me whether the headline fits. Leave the canvas and my files alone.

> Implement that Doop frame on my local homepage using our existing components. Check desktop and mobile in a browser. Leave Doop unchanged.

For a different design, paste a frame link copied from Doop, such as `https://doop.design/c/<canvasId>?frame=<frameId>`. For a link to a specific layer, copy its parent frame link first. The link follows future edits. Canvas permissions still apply, but anyone with the frame ID in the link can view the frame image without signing in. Share the link only with people you trust.

## What gets access

- **doop-design** guides the agent through creating and editing designs in Doop. Changes are live. Even a status update may claim pending feedback. Avoid writes if feedback must stay unassigned. Edits can reset a frame's approval.
- **doop-implement** guides previews and inspection. When you explicitly request an implementation, it directs the agent to change local code and leave the design alone.
- These skills guide the agent. Your Doop account determines actual access. An editor connection can still write. Use a viewer role on the source canvas when edits must be denied. Reads may show your presence. A live preview may already appear before a changed status is detected. For strict sign-off, verify the frame directly before using it.
- Doop receives tool arguments, including identifiers and design content. Cursor and the selected model can receive tool results such as frame markup and screenshots. Keep secrets and private source out of designs and prompts.
- **Frame images.** Canvas sharing settings control who can open the canvas. Anyone with the frame's image URL can see the design, even on a private canvas. Once the frame is deleted, Doop no longer returns the image at that URL. Cached or saved copies may remain, and temporary image links issued earlier may still work until they expire.
- **Uploaded and generated images.** Anyone with a direct link to one of these images can view it. These links may still work after you delete the frame or canvas. Other uploaded assets, such as stylesheets, can also have public links.

Review [Doop's privacy policy](https://doop.design/privacy), [terms](https://doop.design/terms) and [security guidance](SECURITY.md) before connecting.

## Other ways to connect

**Connect AI → Cursor → Add to Cursor** in Doop adds the MCP server alone. Use that option on your own instance for [self-hosted Doop](https://doop.design/docs/self-hosting). Keep this Cloud plugin disabled there. The separate editor extension can open a canvas tab. Avoid adding a second agent connection through it.

## Disconnect or troubleshoot

If you cancel Doop sign-in and Grok Build stays on **Waiting for callback**, run **Developer: Reload Window** and sign in again. After revocation, an **Unauthorized** error can persist. Open **Customize → Plugins → Doop → Configure doop**, use **More actions → Sign Out** on the local connection, then **Sign In**.

If tools are missing, verify that local plugins are allowed, one Doop provider is enabled and the right account has access. Reconnect in Cursor if required. Never paste a token into chat. See the [connection guide](https://doop.design/docs/get-started).

To remove access, disconnect Cursor in **Doop → Settings → Agent keys → Connected agents**. Disable the plugin in Cursor, move only the local `doop` test folder out of the local plugins directory and reload. Re-enable any prior setup you still want.

[Support](https://github.com/doop-design/doop/issues) · [Report a security concern privately](SECURITY.md)

## Development and license

Run `node --test tests/package.test.mjs` from the source repository with Node 22 or newer. These offline checks need no package installation. The plugin loads only the MCP configuration and skills. It has no executable hooks, dependency install step or bundled server.

The connector and documentation are [MIT licensed](LICENSE). The Doop name and logo are brand assets outside that grant. The [Doop application and hosted MCP server](https://github.com/doop-design/doop) remain under [AGPLv3](https://github.com/doop-design/doop/blob/main/LICENSE). The plugin connects over HTTPS. No server code is distributed here.
