# Millennium Rich Presence

This is a separate **desktop Rich Presence client** for the Millennium community. It does not run as part of the hosted Discord bot: Discord Rich Presence uses the local Discord desktop client's IPC connection, so this process must run on the computer whose Discord profile should show the activity.

## 1. Prepare the Discord application

1. Open the Discord Developer Portal and select the application whose Application ID is used as `CLIENT_ID` in the root `.env`.
2. Under **Rich Presence → Art Assets**, upload the supplied Millennium sunrise artwork.
3. Give the uploaded asset the key `millennium_logo` (or set `MILLENNIUM_ASSET_KEY` to the exact key shown in the portal).
4. Save the application changes.

The image file itself must be uploaded in the Developer Portal; the JavaScript code cannot upload Rich Presence art assets to Discord.

## 2. Configure the root .env

Add these values to the repository's root `.env`:

```env
MILLENNIUM_RPC_CLIENT_ID=your_discord_application_id
MILLENNIUM_ASSET_KEY=millennium_logo
MILLENNIUM_INVITE_URL=https://discord.gg/CdEFB6ygTj
```

Use the Application ID, not the bot token. Never put a bot token in this file's Rich Presence settings.

## 3. Run it on your PC

Install and run the standalone presence client:

```bash
cd presence
npm install
npm start
```

Keep the official Discord desktop app open and keep this process running. The activity shows **Playing Millennium**, the large Millennium artwork, the live elapsed timer, and a **JOIN NOW !** button linking to the configured invite.

## Important limitations

- A normal Discord bot account cannot display custom Rich Presence artwork, elapsed-time metadata, or custom URL buttons. This companion client displays Rich Presence on the Discord user account running it locally.
- Rich Presence is not visible just because the hosted bot process is running; the desktop client must be running on the same computer.
- The art asset key must match the key uploaded in the Developer Portal.
