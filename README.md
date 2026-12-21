# Minecraft Server Info Bot v1.0.0

A separate Discord bot that displays your Minecraft server's plugin and resource-pack lists.

## Commands
- `/plugin` — shows entries from `plugins.json`
- `/resources` — shows entries from `resources.json`
- `/help` — explains the commands

Long lists are split into pages with Previous/Next buttons. Only the person who ran the command can use those buttons.

## Important limitation
This bot does **not** automatically read Aternos' installed plugin or resource-pack files. The lists are maintained manually in the two JSON files. This avoids pretending that a normal Minecraft status ping can reveal installed files.

## Add a plugin
Edit `plugins.json`:

```json
[
  {
    "name": "EssentialsX",
    "version": "2.21.2",
    "description": "Common server commands and utilities.",
    "author": "EssentialsX Team",
    "url": "https://essentialsx.net/"
  }
]
```

## Add a resource pack
Edit `resources.json`:

```json
[
  {
    "name": "Example Resource Pack",
    "version": "1.0",
    "description": "A short description of the pack.",
    "author": "Your name"
  }
]
```

Use valid JSON: double quotes around text, commas between entries, and no comma after the final entry. If you have none to list yet, leave the file as `[]`.

## Run locally
Requires Node.js 18 or newer.

```bash
npm install
```

Set these environment variables:
- `DISCORD_TOKEN` — bot token from the Discord Developer Portal
- `DISCORD_CLIENT_ID` — Application ID from General Information
- `DISCORD_GUILD_ID` — optional Discord server ID; setting it makes commands update in that server quickly

Then run:

```bash
npm start
```

## Deploy on Railway
1. Upload these files to a new GitHub repository.
2. Create a new Railway project and deploy from that repository.
3. Add `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` in Railway Variables.
4. Add `DISCORD_GUILD_ID` if you want fast command registration in your server.
5. Deploy/redeploy and check the Railway logs.

Do not put your bot token in GitHub or share it with anyone. If it is exposed, reset it in the Developer Portal.

## Discord invite permissions
OAuth2 scopes: `bot` and `applications.commands`.
Bot permissions: View Channels, Send Messages, Embed Links, Read Message History.

## Updating lists
Edit `plugins.json` and/or `resources.json` in GitHub and commit the changes. Railway should redeploy automatically if connected to the repository.
