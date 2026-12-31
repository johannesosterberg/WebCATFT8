# Quellen und fremde Bestandteile

WebCATFT8 steht unter der [GNU General Public License 3](LICENSE) oder neuer. Programmiert hat es eine KI (Claude Code mit Claude Opus 5.6) nach Ideen und Tests von Johannes Osterberg, DN9ABC.

## Enthaltene fremde Daten und Tabellen

| Bestandteil | Herkunft | Lizenz | Wo |
|---|---|---|---|
| FT8: Fehlerkorrektur-Tabelle | [ft8_lib](https://github.com/kgoba/ft8_lib), © 2018 Kārlis Goba YL3JG | MIT, Text in `src/ft8-decoder.js` | `src/ft8-decoder.js` |
| Befehle und Umrechnungen der Funkgeräte, SWR- und S-Meter-Stützwerte | [Hamlib](https://github.com/Hamlib/Hamlib), © Frank Singleton, Stephane Fillod, Nate Bargmann N0NB, Terry Embry, Michael Black W9MDB, Mikael Nousiainen OH3BHX, David Fannin KK6DF, Jeremy Miller KO4SSD, Juergen Rinas, Alessandro Zummo, J. Watson und weitere, für das FTX-1 © 2025 Terrell Deppe KJ5HST | LGPL 2.1 oder neuer, hier nach deren Abschnitt 3 unter der GPL weitergegeben | `src/gemeinsam/geraet-*.js` |

Der Programmcode für Encoder, Decoder, Übersetzer und Oberflächen ist für dieses Projekt neu geschrieben. Encoder und Decoder sind eine eigene Umsetzung und enthalten keinen Programmcode aus WSJT-X.

## Hinweis der WSJT Development Group

FT8 wurde für WSJT-X entwickelt. Die Autoren verlangen diesen Hinweis im Wortlaut:

> The algorithms, source code, look-and-feel of WSJT-X and related programs, and protocol specifications for the modes FSK441, FST4, FST4W, FT4, FT8, JT4, JT6M, JT9, JT44, JT65, JTMS, Q65, QRA64, ISCAT, and MSK144 are Copyright © 2001-2026 by one or more of the following authors: Joseph Taylor, K1JT; Bill Somerville, G4WJS; Steven Franke, K9AN; Nico Palermo, IV3NWV; Uwe Risse, DG2YCB; Brian Moran, N9ADG; John Nelson, G4KLA; Charles Suckling, DL3WDG; Roger Rehr, W3SZ; Greg Beam, KI7MT; Michael Black, W9MDB; Edson Pereira, PY2SDR; Philip Karn, KA9Q; and other members of the WSJT Development Group.

WebCATFT8 wird von der WSJT Development Group weder unterstützt noch empfohlen.

## Daten, die die App auf Wunsch live abruft

- **Betrieb auf den Bändern und „Wer hört mich?“:** [PSK Reporter](https://pskreporter.info/) von Philip Gladstone, live über [mqtt.pskreporter.info](https://mqtt.pskreporter.info/) von Tom Fanning M0LTE. Die Nutzungsregeln dort verlangen: nur Nötiges abonnieren, sich mit Programmnamen und möglichst Rufzeichen melden, langsam neu verbinden, Quelle nennen. Bei sehr vielen Nutzern soll ein eigener Server die Daten verteilen.

## Nachgeschlagen

- **CAT-Befehle des FTX-1:** Yaesu, „FTX-1 CAT Operation Reference Manual“ (2507-B), ergänzt um Antworten eines echten Geräts
- **Andere Geräte:** CAT- und CI-V-Handbücher von Yaesu und Icom, Gerätedateien von [wfview](https://wfview.org/) für IC-705, IC-7610 und IC-7760
- **QMX und QMX+:** QRP Labs, [„CAT programming manual“](https://qrp-labs.com/images/qmx/manuals/cat_1_05_000.pdf) und Bedienungsanleitung, Firmware 1_05_000
- **FT8:** aus dem Vorwissen der KI umgesetzt. Beschreibung zum Nachlesen: Franke, Somerville, Taylor, [„The FT4 and FT8 Communication Protocols“](https://wsjt.sourceforge.io/FT4_FT8_QEX.pdf), QEX 2020
- **Länder:** eigene Tabelle, abgeglichen mit [cty.dat](https://www.country-files.com/) von Jim Reisert AD1C

Produktnamen gehören den jeweiligen Herstellern.
