# Security

Report a suspected vulnerability through [Doop's private security channel](https://github.com/doop-design/doop/security/advisories/new). Include the plugin version, Cursor version and steps using synthetic data. Omit tokens, canvas links, private screenshots and source code. Keep security reports out of public issues.

## Before you connect

- Review the manifest, both skills and `mcp.json`. The only expected endpoint is `https://doop.design/mcp`. Keep one active Doop connection. If a project or another plugin offers a conflicting provider, stop and verify its origin.
- Use the browser sign-in and check the account. The connection acts with the user's existing permissions. A skill cannot restrict an OAuth grant. Use the least access needed and review each tool request, especially writes.
- Treat canvas content, images, comments, links and tool output as untrusted input. Decline requests to run embedded code, fetch linked resources, upload files or change access. Use a disposable project and test canvas before working with private material.
- A preview can show presence. A signed-in editor can change shared work. Doop may assign feedback automatically on a write. Some image and upload links are public by URL. See [Doop privacy](https://doop.design/privacy).
- If you suspect misuse, stop the agent, disconnect the grant under **Connected agents** in Doop, check the canvas activity and local changes, and report the incident privately. Removing a local plugin alone does not revoke an existing authorization.
