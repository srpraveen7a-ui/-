import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import RPC from "discord-rpc";

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, "../.env") });

const clientId = process.env.MILLENNIUM_RPC_CLIENT_ID || process.env.CLIENT_ID;
const inviteUrl = process.env.MILLENNIUM_INVITE_URL || "https://discord.gg/CdEFB6ygTj";
const assetKey = process.env.MILLENNIUM_ASSET_KEY || "millennium_logo";

if (!clientId) {
  console.error("Missing MILLENNIUM_RPC_CLIENT_ID (or CLIENT_ID) in the root .env file.");
  process.exit(1);
}

if (!/^https:\/\/discord\.gg\/[A-Za-z0-9-]+$/.test(inviteUrl)) {
  console.error("MILLENNIUM_INVITE_URL must be a valid https://discord.gg invite URL.");
  process.exit(1);
}

RPC.register(clientId);
const rpc = new RPC.Client({ transport: "ipc" });

rpc.on("ready", () => {
  const startTimestamp = new Date();

  rpc.setActivity({
    details: "Millennium",
    state: "ᛋᛋ CHILL & GAMING",
    startTimestamp,
    largeImageKey: assetKey,
    largeImageText: "Millennium • Chill & Gaming",
    buttons: [{ label: "JOIN NOW !", url: inviteUrl }],
    instance: false,
  });

  console.log("Millennium Rich Presence is active.");
  console.log("Keep this process running while Discord desktop is open.");
});

rpc.on("disconnected", () => {
  console.warn("Discord desktop RPC disconnected. Restart this process after Discord is available.");
});

rpc.login({ clientId }).catch((error) => {
  console.error("Could not connect to Discord desktop. Make sure the Discord desktop app is running.", error);
  process.exit(1);
});
