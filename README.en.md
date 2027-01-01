# WebCATFT8

[Deutsche Fassung](README.md)

FT8 in your browser: worldwide radio contacts with little power, even with very weak signals. WebCATFT8 receives, transmits and controls the radio over USB. It supports 25 radios with a built-in USB sound card from **Yaesu, Icom, Kenwood, Elecraft and QRP Labs (QMX)**. So far only the Yaesu FTX-1 has been used as real hardware, and feedback on all the others is welcome. The user interface is available in German and English.

FT8 comes from [WSJT-X](https://wsjt.sourceforge.io/wsjtx.html). WebCATFT8 is a separate private project and not part of it.

**[Open WebCATFT8 in your browser](https://johannesosterberg.github.io/WebCATFT8/)** (Google Chrome or Microsoft Edge on a computer)

![WebCATFT8 with waterfall, received messages and operating panel, sample data](bilder/ft8.png)

<sub>The picture shows sample data with a simulated radio.</sub>

## What it does

- **Reply with one click:** clicking a message starts the contact, the app carries it through to the end and logs it.
- **Call CQ** with an adjustable number of tries, continuing after a contact if you like
- **Waterfall with callsigns:** they appear at the frequency the station transmits on. Green is calling CQ, red is calling you.
- **What's happening on the bands?** How many stations can be heard in your area on each band (live from PSK Reporter if you want it)
- **Who hears me?** Shows live which stations receive your signal (via PSK Reporter, only if you want it)
- **Who is on which band?** Which callsign you heard where during the last 24 hours
- **Logbook:** saves and loads ADIF files
- **SWR sweep** across a band, automatic audio level
- **Country, grid square and approximate distance** for each station, plus the country of the station it is calling. Click the grid square to see it on the map.
- German and English user interface

![Overview of the bands and who hears you, sample data](bilder/baender.png)

Not included yet: FT4, contest operation, and reporting what you receive to PSK Reporter.

## Getting started

There is nothing to install:

1. Open **[https://johannesosterberg.github.io/WebCATFT8/](https://johannesosterberg.github.io/WebCATFT8/)** in **Google Chrome or Microsoft Edge** on a computer. Safari and Firefox cannot talk to serial devices.
2. Connect the radio to the computer over USB, select it at the top and click “Connect”.
3. Click “Start receiving” and allow the microphone on every visit. This is how the browser gets the audio from the radio.

GitHub only delivers the page, everything else runs on your computer. Logbook, settings and everything you receive stay in your browser. The app only goes online in these cases:

- **Time:** see the next section.
- **Finding your grid square by location:** the browser then asks its location service.
- **Clicking a grid square such as JO62:** opens OpenStreetMap in a new tab. The position of that square is sent.
- **“Live from PSK Reporter”:** both boxes are off at first. “What's happening on the bands?” sends your grid square to `mqtt.pskreporter.info`, “Who hears me?” sends your callsign.

### The clock has to be right

FT8 transmits and receives in a fixed rhythm based on UTC. If the computer's clock is off by more than about a second, decoding gets worse or fails completely. A browser cannot set the computer's clock, but WebCATFT8 removes the error when receiving and transmitting:

- **Automatic:** The app looks up the exact time when it opens, then hourly while receiving, and after the computer wakes from sleep. Next to the band it shows how far your computer's clock is off. You can turn this off under “More settings”.
- **Where it asks:** The online version only requests its own page at GitHub a few times. Started from your own computer, it asks `time.akamai.com`. Like any web server, Akamai sees your IP address when it does.
- **Without internet:** If the received stations are off by more than 0.7 seconds on average, “Correct clock” appears next to the time. The app then follows the stations.

The correction only applies inside the app and only until you reload the page. The computer's clock stays as it is.

### Without internet: start it from your own computer

Useful for portable operation, for example. You also need **Python 3**.

1. Download the project (green “Code” button, then “Download ZIP”) and unpack it.
2. Start it:
   - **Mac:** double-click `WebCATFT8 starten.command`. The first time, macOS blocks the file because it comes from the internet. Allow it in System Settings → Privacy & Security.
   - **Windows:** double-click `WebCATFT8 starten.bat` (not tested).
   - **Linux or by hand:** `python3 server.py` (not tested on Linux).
3. The browser opens `http://localhost:8739/`.

**Why does this need a server?** Double-clicking the HTML file is not enough. For files on your disk (`file://`), Chrome does not remember the microphone permission and therefore does not reveal the audio outputs either. Without an audio output, WebCATFT8 cannot transmit. A web page can get lasting access to audio and USB, but only at a secure address: `https://` as in the online version, or `http://localhost` on your own computer. That is what `server.py` is for. It only serves this page and cannot be reached from other computers.

The browser keeps logbook and settings separately for each address, so the online version and the version on your computer each have their own logbook. To move it, click “Save ADIF” in one and “Load ADIF” in the other. The app recognises duplicate contacts.

## Radios

Only radios with a built-in USB sound card are included.

| Manufacturer | Radios | Status |
|---|---|---|
| Yaesu | FTX-1 | used with a real radio |
| Yaesu | FT-710, FT-991, FT-991A, FTDX10, FTDX101D, FTDX101MP | **untested** |
| Icom | IC-705, IC-7100, IC-7300, IC-7300MK2, IC-7410, IC-7600, IC-7610, IC-7760, IC-7850/7851, IC-905, IC-9100, IC-9700 | **untested** |
| Kenwood | TS-590S, TS-590SG, TS-890S, TS-990S | **untested** |
| Elecraft | K4 | **untested** |
| QRP Labs | QMX, QMX+ | **untested** |

**QMX:** set the volume of the QMX to maximum on the computer. It measures the pitch of the transmit audio and only transmits when the level is close to full. The transmit power cannot be set over USB.

“Untested” means: the commands come from manuals and from [Hamlib](https://github.com/Hamlib/Hamlib) and were only checked against simulated radios. Start with receiving, and first try transmitting at low power into a dummy load.

**Do you own one of these radios?** Feedback helps a lot, even if everything works. Please open an issue with the template “Funkgerät getestet / Radio tested”.

## Transmit safety

- Nothing is transmitted until “Enable transmit” is ticked. Changing the band clears it again.
- Every transmission has a time limit. If the radio stops responding or the SWR is too high, the app stops.
- Stay at the radio while transmitting. Whether you may transmit on a frequency depends on your license.

## For developers

No framework, no packages. `python3 build.py` builds a single HTML file in `docs/`. Sources are in `src/`; radios, connection and waterfall are in `src/gemeinsam/`. Open `test/geraetetest.html` in Chrome to check the command translation for all radios except the FTX-1 against simulated radios. Code comments are in German.

## License and liability

[GNU General Public License 3](LICENSE) or later. © 2026 Johannes Osterberg, DN9ABC. All sources and third-party parts are listed in [QUELLEN.md](QUELLEN.md) (German).

FT8 comes from [WSJT-X](https://wsjt.sourceforge.io/wsjtx.html). WebCATFT8 contains no program code from it. This notice applies to the mode:

> The algorithms, source code, look-and-feel of WSJT-X and related programs, and protocol specifications for the modes FSK441, FST4, FST4W, FT4, FT8, JT4, JT6M, JT9, JT44, JT65, JTMS, Q65, QRA64, ISCAT, and MSK144 are Copyright © 2001-2026 by one or more of the following authors: Joseph Taylor, K1JT; Bill Somerville, G4WJS; Steven Franke, K9AN; Nico Palermo, IV3NWV; Uwe Risse, DG2YCB; Brian Moran, N9ADG; John Nelson, G4KLA; Charles Suckling, DL3WDG; Roger Rehr, W3SZ; Greg Beam, KI7MT; Michael Black, W9MDB; Edson Pereira, PY2SDR; Philip Karn, KA9Q; and other members of the WSJT Development Group.

Use at your own risk. I am not liable for damage caused by using this software, for example to the radio, amplifier, antenna or computer. This does not apply in cases of intent or gross negligence, or where the law requires liability.

Idea and testing: Johannes Osterberg, DN9ABC. Programmed with Claude Code (Claude Opus 5.6). Private project, not connected with the manufacturers or the WSJT Development Group.
