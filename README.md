<div align="center">

# LeHari Chat

**LeHari Chat 2.3** · [**Install on your phone**](https://lehari1992.github.io/lehari-chat/app/) · [**Mac and Windows**](#studio)

[**Open chat**](https://lehari1992.github.io/lehari-chat/?lang=en) · [**Otvori chat**](https://lehari1992.github.io/lehari-chat/?lang=me) · [**Studio source ZIP**](https://raw.githubusercontent.com/lehari1992/lehari-chat/main/downloads/LeHari-Chat-Studio.zip) · [**Uputstvo**](studio/README.md)

[![LeHari Chat with three tools and a keyword box](assets/chat.jpg)](https://lehari1992.github.io/lehari-chat/?lang=en)

</div>

## One link for your audience

Put the chat in your bio, or send readers straight to the tool in your post. Each card contains a download, setup instructions and a first prompt. The English and Montenegrin versions work on desktop and mobile.

| Share this link | What opens |
| :-- | :-- |
| [IG](https://lehari1992.github.io/lehari-chat/?lang=me&tool=ig) | Plan a Reel, from the first line to the shot list. |
| [Founder](https://lehari1992.github.io/lehari-chat/?lang=me&tool=founder) | Check how much cash you need, how many units cover costs and how long payback might take. |
| [SEO](https://lehari1992.github.io/lehari-chat/?lang=me&tool=seo) | Find a useful search topic and identify improvements for a page. |

<p align="center">
  <img src="assets/mobile.jpg" alt="Mobile menu in Montenegrin" width="25%">
  &nbsp;
  <img src="assets/founder.jpg" alt="Founder result with the download, setup guide and starter prompt" width="70%">
</p>

The public chat uses keyword matching in the browser. It does not send typed messages to a server or synchronize conversations with Studio. Downloads and setup guides open external pages.

## Studio

### Start in under a minute

| Where | Get started |
| :-- | :-- |
| iPhone or Android | [Open the web app](https://lehari1992.github.io/lehari-chat/app/). Tap **Install** for device instructions. |
| Mac, Apple silicon or Intel | [LeHari-Chat-Mac.zip](https://raw.githubusercontent.com/lehari1992/lehari-chat/main/downloads/LeHari-Chat-Mac.zip) · Extract and open **LeHari Chat**. |
| Windows x64 | [LeHari-Chat-Windows.zip](https://raw.githubusercontent.com/lehari1992/lehari-chat/main/downloads/LeHari-Chat-Windows.zip) · Extract and open **LeHari Chat.exe**. |
| ChatGPT | [LeHari-Chat-Skill.zip](https://raw.githubusercontent.com/lehari1992/lehari-chat/main/downloads/LeHari-Chat-Skill.zip) · In accounts with Skills use Add → Upload. |
| Codex or Claude Code | In Studio choose **Set up an assistant** and install the local skill. Start a fresh session with `$lehari-chat` in Codex or `/lehari-chat` in Claude Code. |

Desktop previews use a local ad hoc signature on Mac and no publisher signature on Windows. Your OS may block opening the package. Use the web version or reviewed source if your computer requires verified software. The launcher tries to place an icon on your Desktop. It uses Node.js 24 or downloads a pinned runtime verified by SHA-256. No Docker is required. Voice following is optional and requires a local model.

On startup the launcher checks GitHub for a signed Studio ZIP and stages verified updates. To apply an update, save work, select **Studio → Check installation → Stop local server**, then reopen the app. Closing a browser tab does not stop the server. A runtime or launcher upgrade requires a new desktop package. [Launcher details](desktop/README.md)

### Take it with you

[<img src="assets/phone.png" width="150" alt="Scan to open mobile LeHari Chat">](https://lehari1992.github.io/lehari-chat/app/)

On iPhone use Safari → Share → Add to Home Screen. On Android use Chrome → Add to Home screen → Install. After the first online load, reopen from the icon. Save replies, create a keyword rule, or read a script with a continuous speed control. Web updates apply after closing all open app tabs and reopening. External links need an internet connection.

The phone and the desktop keep separate local data. Copy or share only what you choose. ChatGPT and Claude web open separately for manual prompt handoff. Nothing is sent automatically. [Privacy and support](https://lehari1992.github.io/lehari-chat/app/privacy.html) · [iOS and Android source projects](downloads/LeHari-Mobile-Source.zip). Store builds are previews pending signing, device tests and review.

**Na telefonu** otvori [LeHari Chat](https://lehari1992.github.io/lehari-chat/app/?lang=me) pa dodirni **Instaliraj**. Za računar raspakuj svoj ZIP i pokreni LeHari Chat. Dugme **Studio** otvara pomoćnika za prvo pokretanje i QR kod. U chatu probaj **Founder**. Dobijeni nacrt pregledaš prije dijeljenja.

### Desktop features

**English and Montenegrin** · [Open in English](http://127.0.0.1:48372/?lang=en) or [otvori na crnogorskom](http://127.0.0.1:48372/?lang=me) once Studio is running. The **EN / ME** button switches all seven sections, the script editor, calculator, shot plans and three built-in scripts. Your own words, contact notes and saved rules stay as written.

The teleprompter now moves continuously as you read. **Tempo** follows your selected pace. **Voice** follows recognized words and holds during silence. Set the spoken language independently of the menus. Read the [bilingual guide](studio/README.md) for controls and draft examples.

**Turn a comment into a draft you can check before sending.** Enter a comment or import a JSON file. Preview the matching rule, review the draft, tag the contact and move them through your sales board. The screenshots show the Montenegrin interface from version 2.1 with fictional contacts in a separate demo database.

![Studio dashboard with example contacts, rule states, an inbox count and channel breakdown](assets/desk.jpg)

### Start from source

Download [LeHari-Chat-Studio.zip](https://raw.githubusercontent.com/lehari1992/lehari-chat/main/downloads/LeHari-Chat-Studio.zip), extract it and open the extracted folder in a terminal. With [Node.js 24](https://nodejs.org/) installed, run the following command.

```sh
node studio.mjs
```

From a checkout of this repository, run `cd studio` first. On macOS the Studio ZIP also includes a launcher called `LeHari-Chat.command`. Open [127.0.0.1:48372](http://127.0.0.1:48372/) while the server runs. Press Control+C in the terminal to stop it. The core uses Node's built-in SQLite and needs no Docker, npm install or API key.

1. Choose **Pregled → Isprobaj pravilo** and try `Može LEHARI FOUNDER?` with the Founder rule selected. Previewing leaves the database unchanged.
2. Choose **Uključi samo lokalno** on a rule when you want drafts for future entries. All three rules start paused on a fresh installation.
3. Import [primjer.json](studio/primjer.json) under **Uvezi JSON** or type a message. Open **Inbox** to review the resulting drafts.

Studio labels entries by channel. It reads only what you enter or import. It does not monitor social accounts, publish posts or send DMs. A reviewed draft means someone reviewed it inside Studio. Delivery and sales are not inferred.

## From a script to a recording

Open [Moje skripte](http://127.0.0.1:48372/founder-reel#scripts) in the running Studio. Paste a script, drop a file or choose **Uvezi fajl**. Supported formats are TXT, Markdown, DOCX, SRT and VTT. Subtitle timestamps are stripped on import. The editor shows reading time and keeps the text separate from the short lines shown on camera.

![Script editor with an imported script, a reading time estimate and a local library](assets/scripts.jpg)

Use **Sačuvaj i učitaj** to save and read, or **Čitaj bez čuvanja** for one take. **Tempo** scrolls at your chosen speed. **Glas** follows your words after the optional local speech setup. The teleprompter has mirror and full-screen controls.

![Teleprompter with three separate scripts, the active line and voice controls](assets/prompter.jpg)

### Three takes, three different questions

Each example includes a separate script, camera plan, caption and prompt. Try changing price and monthly sales under **Računica** to see how the example changes. Times are estimates for the Montenegrin scripts. In English, each take shows its own reading time. Use Download TXT to save the currently selected version.

| Take | Opening line | Duration |
| :-- | :-- | --: |
| [Main Reel](examples/01-Promet-i-zarada.txt) | Šest hiljada eura prometa. A zarada? Nula. | 69 s |
| [Trial 1](examples/02-Prva-narudzba.txt) | Boca deset eura. Otkud onda račun od pet hiljada sedamsto? | 70 s |
| [Trial 2](examples/03-Popust.txt) | Šta prvo da uvezeš iz Kine? Kalkulator. | 65 s |

[Full shooting notes](examples/Skripta.txt) · [Illustrative inputs](examples/primjer.json) · [Calculated example](examples/brojke.json)

<details>
<summary><strong>Optional voice following on macOS</strong></summary>

Stop the running server. From the folder containing `studio.mjs`, set up Python and the speech model once. This step downloads the dependencies and a large model. The ZIP contains neither of them.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install faster-whisper==1.2.1 numpy==2.2.6
.venv/bin/python -c 'from huggingface_hub import snapshot_download; snapshot_download("deepdml/faster-whisper-large-v3-turbo-ct2")'
export LEHARI_PYTHON="$PWD/.venv/bin/python"
node studio.mjs
```

Use Python 3.11 or 3.12. Set `LEHARI_PYTHON` again when starting Studio in a new shell. If you already have the [model](https://huggingface.co/deepdml/faster-whisper-large-v3-turbo-ct2), you can skip the download and set `LEHARI_MODEL` to the absolute path of the directory containing its model and tokenizer files.

Choose **Glas → Prati moj glas** and allow microphone access. In English, choose **Voice → Follow my voice**. Select **Crnogorski** for the Croatian speech model setting or **English** for English speech. Pause and resume naturally. Click a line to repeat it. If the in-app browser cannot access the microphone, open the same local address in Safari. Audio is processed in short chunks on the local machine. Studio does not save audio or transcripts.

</details>

<details>
<summary><strong>Storage, tests and source</strong></summary>

The public site is [index.html](index.html) plus its illustration. The [local app](studio/) listens on loopback. Keep it on a trusted personal device. Anyone with access to the local port can use the panel. The downloaded version stores messages and scripts in unencrypted SQLite files under `~/.lehari-chat/`. Set `LEHARI_DATA` to use another directory. Keep your databases and real imports out of version control.

Run `node --test test.mjs scripts.test.mjs` from the Studio directory. Tests use temporary databases. Read the [local guide](studio/README.md) for import fields, rule versions, draft scheduling and CLI usage.

</details>

Built by **Haris Memić**. The [keyword matcher](studio/match.mjs) adapts code from [ChatbotX Community](https://github.com/ChatbotXIO/ChatbotX) by AhaChat LLC. Its [copyright and license notice](studio/LICENSE-ChatbotX) is included.
