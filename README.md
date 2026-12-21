# Minecraft Server Info Bot v1.1.0

A Discord bot that displays manually maintained lists of your Minecraft server's plugins, resource packs, and datapacks.

## Commands
- `/plugin` — shows entries from `plugins.json`
- `/resources` — shows entries from `resources.json`
- `/datapacks` — shows entries from `datapacks.json`
- `/help` — explains the commands

Long lists are split into pages with Previous/Next buttons. Only the person who ran the command can use those buttons.

## Important limitation
This bot does **not** automatically read Aternos' installed files. The lists are maintained manually in JSON files. A normal Minecraft status ping cannot reveal the installed plugin, resource-pack, or datapack files.

## Current datapack
The existing Ore Vein Miner entry has been moved from `resources.json` into `datapacks.json`, based on the server file location shown (`world/datapacks/`).

## Add a plugin
Edit `plugins.json`:
```json
[
  {
    "name": "Example Plugin",
    "version": "1.0",
    "description": "A short description.",
    "author": "Creator",
    "url": "https://example.com/"
  }
]
```

## Add a resource pack
Edit `resources.json` using the same entry format. Leave it as `[]` if no resource packs are installed.

## Add a datapack
Edit `datapacks.json`:
```json
[
  {
    "name": "Ore Vein Miner",
    "version": "3.2.0",
    "description": "Crouch + Break an ore to vein mine connected ore blocks",
    "author": "quillphen",
    "url": "https://aternos.org/content/project/tCDkqLSuNMEqjBTh"
  }
]
```

Use valid JSON: double quotes around text, commas between entries, and no comma after the final entry.

## Run locally
Requires Node.js 18 or newer.
```bash
npm install
npm start
```

Set these environment variables:
- `DISCORD_TOKEN` — bot token from the Discord Developer Portal
- `DISCORD_CLIENT_ID` — Application ID from General Information
- `DISCORD_GUILD_ID` — optional Discord server ID; setting it makes commands update in that server quickly

## Deploy on Railway
1. Replace the files in your GitHub repository with the contents of this ZIP.
2. Commit the changes.
3. Railway should redeploy automatically if connected to the repository.
4. Check Railway logs for successful startup and slash-command registration.

Do not put your bot token in GitHub or share it with anyone. If it is exposed, reset it in the Developer Portal.

## Discord invite permissions
OAuth2 scopes: `bot` and `applications.commands`.
Bot permissions: View Channels, Send Messages, Embed Links, Read Message History.

## Updating lists
Edit the matching JSON file in GitHub and commit the changes. Railway should redeploy automatically if connected to the repository.
