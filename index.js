// import module
import {
  makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  Browsers,
  proto,
} from "baileys";
import pino from "pino";
import chalk from "chalk";
import readline from "readline";
import { resolve } from "path";
import { version } from "os";

// tentukan metode penyandingan ( pairing method )
const usePairingCode = true;

// function prompt input terminal
async function question(prompt) {
  process.stdout.write(prompt);
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) =>
    rl.question("", (ans) => {
      rl.close();
      resolve(ans);
    })
  );
}

// function connect to whatsapp
async function connectToWhatsapp() {
  // create creds and save to session
  const { state, saveCreds } = await useMultiFileAuthState("./Sessions");

  // make sure baileys is latest version
  const { version, isLatest } = await fetchLatestBaileysVersion();

  // create socket to whatsapp
  const Alfred = makeWASocket({
    logger: pino({ level: "silent" }),
    printQRInTerminal: !usePairingCode,
    auth: state,
    browser: Browsers.ubuntu("chrome"),
    version: version,
    syncFullHistory: true,
    generateHighQualityLinkPreview: true,
    getMessage: async (key) => {
      if (store) {
        const msg = await store.loadMessage(key.remoteJid, key.id);
        return msg?.message || undefined;
      }

      return proto.Message.fromObject({});
    },
  });

  // handle pairing code
  if (usePairingCode && !Alfred.authState.creds.registered) {
    try {
      const phoneNumber = await question(
        "🦇 Enter phone number that start with 62 : "
      );
      const pairingCode = await Alfred.requestPairingCode(phoneNumber.trim());
      console.log(`🌕 here you're pairing code : ${pairingCode} `);
    } catch (err) {
      console.error(`⚠️ Failed get pairing code : ${err}`);
    }
  }
  
}
