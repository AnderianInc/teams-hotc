# Children's Ministry setup guide

This is the complete walk-through for setting up the kids check-in kiosk, printer, and print bridge — and running check-in on a Sunday morning.

## 1. How the pieces fit together

There are three things involved during check-in:

```
[ iPad / phone / laptop ]   ← volunteers use this to check kids in
        │  wifi (opens teams.hotc.life)
        ▼
[  Lovable Cloud (internet) ]   ← saves the check-in record
        ▲
        │  wifi (label data)
[  Bridge PC on church wifi  ]   ← small always-on computer near the printer
        │  USB or wifi
        ▼
[  Brother QL label printer  ]   ← prints the name tag + parent slip
```

- **Kiosk**: any iPad, iPhone, Android tablet, Mac or PC on the church wifi. Just opens `teams.hotc.life` in a browser.
- **Bridge PC**: a small always-on computer (a Mac mini, an Intel NUC, or any spare laptop) that sits near the printer and runs one small program. Mobile browsers can't talk directly to network printers, so the bridge does that step for us.
- **Printer**: the Brother QL-800 or QL-1110NWB. Plugs into the bridge PC by USB, or joins the church wifi.

**If any piece is off:**
- Kiosk offline → completed check-ins queue on the device and upload when it reconnects. The printer must still be reachable and labels must print before you confirm attendance.
- Bridge PC off → bridge labels cannot print. Start the bridge before completing a print-required check-in.
- Printer off → labels cannot print. Do not confirm printed labels or complete a print-required check-in until output succeeds.

## 2. Set up the Bridge PC (one time)

Any always-on Windows or Mac computer works. Only needs to be done once.

The bridge is open source: **[github.com/AnderianInc/teams-hotc](https://github.com/AnderianInc/teams-hotc)** → `print-bridge/` folder.

### Option A — Download a prebuilt binary (easiest, no Node.js required)

**Fastest path:** scroll to the top of this Setup & Guide page — the **Download the Print Bridge** panel auto-detects your OS and gives you a one-click download. That's the same file as GitHub Releases, just hosted in-app so you don't have to leave.

If you prefer GitHub: go to [Releases](https://github.com/AnderianInc/teams-hotc/releases) and grab the file for your OS:
   - Windows: `hotc-print-bridge-win.exe` — double-click to run.
   - macOS Apple Silicon (M1/M2/M3): `hotc-print-bridge-macos-arm64.zip` — unzip, then **right-click** `Install Bridge.command` → **Open** (needed once because the app is unsigned).
   - macOS Intel: `hotc-print-bridge-macos-intel.zip` — same steps as Apple Silicon.
   - Linux: `hotc-print-bridge-linux.zip` — unzip, `chmod +x hotc-print-bridge-linux`, run.

On first launch it generates a self-signed certificate so iPads can reach it over HTTPS. On macOS with a USB printer, install the Brother driver and add the printer in System Settings first; the bridge will auto-detect a Brother/QL printer.

> **macOS "gibberish file" fix:** if you downloaded a bare `hotc-print-bridge-macos` file (no `.zip`) from an older release, macOS strips the executable bit and opens it in TextEdit as random characters. Delete it and grab the current `.zip` release instead.


### Option B — Run from source (for developers / contributors)

Requires [Node.js 18+](https://nodejs.org).

```
git clone https://github.com/AnderianInc/teams-hotc.git
cd teams-hotc/print-bridge
npm install
bash "Install Bridge.command"  # macOS one-time install
# Windows: double-click start-bridge.bat
```

You should see `HTTPS listening on 0.0.0.0:9443` and a list of LAN URLs like `https://192.168.1.50:9443`. Write down that IP as a fallback — normally auto-discovery finds it.

### macOS: one-time setup and everyday controls

In new macOS downloads, right-click **Install Bridge.command → Open**. Setup installs the bridge in a permanent location, preserves your working settings and certificates, starts it in the background, and asks if you want it to start whenever you log in. macOS may require approval in **Privacy & Security** because the app is not Apple-notarized.

Then use **Desktop → HOTC Bridge Control.command**:
- **Start** or **Stop** the bridge whenever needed.
- **Enable start at login** or **Disable start at login**. This does not start or stop it immediately.
- **Status** or **Open logs** if it fails to start.

No cloning, certificate generation, or start command is needed each Sunday. Keep the Mac logged in, awake, and on church Wi-Fi. Check the printer connection in the app before the first family arrives. Older downloads do not contain these controls; they require a new bridge release.

For an existing source installation, run **Install Bridge.command** in the print-bridge folder once. Node.js is required for this source option; dependencies are installed once automatically. Your current settings and certificates are retained.

**Windows:** put a shortcut to the binary or `start-bridge.bat` in `shell:startup` to start at login; close its window to stop it.

## 3. Set up the Brother QL printer

**Load labels**: DK-2205 continuous 2.4" (62mm) roll works best for name tags.

**Connect to the bridge PC** — pick one:

- **USB (easiest, required for QL-810W)**: plug the printer into the bridge PC. Install the Brother P-touch driver from brother.com. On macOS, make sure the printer appears in System Settings → Printers & Scanners before launching the bridge.
- **Wifi (QL-820NWB / QL-1110NWB only)**: use Brother's iPrint&Label app to join the printer to the church wifi. In the bridge's `.env` file (source install) or alongside the binary, set `PRINTER_HOST=<printer-ip>`.

> **Bluetooth note:** The QL-810W has no Bluetooth. The QL-820NWB has Bluetooth *Classic (SPP)*, which browsers cannot pair with — connect it by USB or wifi via the bridge instead.

**Test the bridge** by opening `https://<bridge-ip>:9443/status` in a browser on the bridge PC. It should show `ok: true` and `reachable: true`. If it shows `reachable: false`, the app can see the bridge but the bridge cannot see the printer yet.

## 4. Set up the kiosk (iPad / phone / laptop)

On each device volunteers will use:

1. Open **teams.hotc.life** in Safari (iPad/iPhone) or Chrome (Android/Mac/PC).
2. Sign in as a Children's Ministry volunteer.
3. Add to Home Screen for full-screen mode:
   - **iPad/iPhone**: Share button → *Add to Home Screen*.
   - **Android**: three-dot menu → *Add to Home screen*.
4. Open **Children's Ministry → Check-In**.
5. Tap the printer icon in the header → **Network bridge** → **Open status**. Approve the browser certificate warning once if prompted.
6. Return to the app and tap **Auto-find bridge**. It should discover the bridge automatically. If not, paste the IP from step 2, such as `https://192.168.1.50:9443`, then tap **Connect**.

### One-time cert trust on iPad

Because the bridge uses a self-signed HTTPS certificate, iOS asks you to trust it once per device:

1. Open the status page for your known church bridge and review the certificate warning.
2. A Safari website exception and an installed trusted certificate are different steps. If your setup provides a certificate profile, install it using the bridge setup instructions.
3. Full trust settings apply only to an installed certificate; opening a website warning does not install one. Ask the setup operator for help if the bridge certificate is not available.

Certificate trust is a one-time setup per device, but network and printer readiness still need to be checked before service.

## 5. Sunday morning flow

1. Turn on the bridge PC and printer. Wait ~30 seconds.
2. Open the kiosk. It reconnects to the bridge silently — the printer icon turns green.
3. When a family arrives:
   - Search by last name in the **Check-In** tab.
   - Tap **Check In** next to each child.
   - Review and print the three labels, then confirm **Labels printed — Check in** only after physical output succeeds. Give the parent the matching pickup slip.
4. At pickup: **Check Out** tab → scan or type the security code from the parent's slip → confirm.

If a parent is new, use **Register family** to add them, then check in.

## 6. Troubleshooting

- **"Bridge not found"** — check the bridge PC is awake, on the same wifi, and the bridge service is running. On macOS use **HOTC Bridge Control.command → Status** or **Start**; no terminal window needs to remain open. Then use **Open status** once to trust the certificate before retrying Auto-find.
- **Status opens but shows `reachable: false`** — the bridge is running, but the Brother printer is not reachable. Check printer power, USB cable, macOS/Windows printer install, or `PRINTER_HOST` if using printer wifi.
- **"Printer offline"** — power-cycle the printer. If USB, unplug and replug. Reload the bridge tab.
- **Labels come out blank or partially** — you're using the wrong label size. DK-2205 continuous is what we're set up for.
- **iPad won't trust the cert** — repeat step 4's cert trust; make sure you're on the church wifi (not cellular).
- **Check-ins not saving** — the offline banner shows pending count; they upload automatically when connectivity returns.

Still stuck? Message a team lead through **Feedback** in the sidebar.

## Bridge reachable on the host PC but not from other devices

If status opens on the bridge computer but not another device, investigate network reachability, firewall rules, and certificate trust. Check these possibilities:

1. **Windows firewall** — on the bridge PC, run PowerShell as Administrator:

   ```powershell
   New-NetFirewallRule -DisplayName "HOTC Print Bridge" `
     -Direction Inbound -Protocol TCP -LocalPort 9443,9999 `
     -Action Allow -Profile Private
   ```

2. **macOS firewall** — System Settings → Network → Firewall → Options → allow incoming connections for `hotc-print-bridge-macos` (or `hotc-print-bridge-macos-arm64`). The first time the bridge starts, macOS prompts you — click **Allow**.

3. **Wifi client isolation ("AP isolation")** — many church/guest wifi networks block device-to-device traffic. Quick test: create a hotspot from the bridge PC and connect the phone to it; if the bridge works there, ask IT to check isolation or other restrictions on the church network. Ask IT to disable client isolation on the SSID the kiosks and bridge PC share.

4. **`.local` name doesn't resolve on Windows** — `hotc-print-bridge.local` needs Bonjour, which ships with iTunes or Bonjour Print Services. Without it, paste the LAN IP shown in the bridge console (for example `https://192.168.1.42:9443`) into the Network bridge popover.

## AirPrint and common bridge status messages

AirPrint is available alongside the Bridge. Keep your working Bridge settings while testing it. Review landscape orientation and the correct 62 mm stock in the printer's available settings. A browser cannot command the Brother cutter or prove physical printing; cutter behavior depends on printer settings. A black strip or incorrect orientation is not a successful print. Select **Canceled / Not printed** and test the printer setup before retrying.

- **`reachable: false`**: the bridge responds, but cannot reach the printer. Check power, cable/network address, and the installed printer.
- **`transport: none`, `target: null`**: no printer target was detected. On macOS, install the Brother driver and add the printer, then restart the bridge. Ask the setup operator to check the configured printer name if automatic detection fails.
- **`DNS_PROBE_FINISHED_NXDOMAIN`**: the bridge hostname did not resolve. Try its known LAN IP, such as `https://192.168.1.50:9443`, rather than changing certificate settings. `.local` discovery can behave differently in Chrome and Safari.
- **Mac reports “killed”**: keep the existing working installation and ask the setup operator to check the downloaded package. Do not repeatedly reinstall or assume a new release has been published. Source installations need Node.js and the one-time installer; installer/startup behavior must be tested on the actual Mac.

Downloads depend on the available release. A successful app update does not itself publish a new Print Bridge package.
