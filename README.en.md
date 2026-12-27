# MyTubeTool

[Türkçe](README.md) · **English**

A Chrome extension that blocks YouTube ads and downloads the open video as MP4 or MP3. For 64-bit Windows 10 and 11.

**Developer: Fırat AKTÜRK**

- Runs only on YouTube addresses and collects no data.
- Downloads are done by yt-dlp on your computer. It connects directly to YouTube and does not use your cookies or account.
- Supports Turkish and English. The extension follows Chrome's language; you choose the language during setup.
- Does not update itself.

![The Download button below a video](kurulum/rehber/en/4-indir.png)

> [!WARNING]
> **Legal notice and disclaimer.** The download feature is only for downloading, **for testing purposes**, videos whose copyright the user owns. Copying, distributing or using someone else's work without permission is a criminal offense. All responsibility for using the software outside its purpose or unlawfully lies with the user; the developer accepts no liability. Full text: [Legal notice and terms of use](eklenti/kosullar.en.txt)

## Installation
1. Download `MyTubeTool-Setup-1.2.0.exe` from the **Releases** page and run it. It does not ask for administrator rights. About 87 MB of tools are downloaded during setup; the installed size is about 350 MB.
2. Follow the illustrated guide that opens at the end: `chrome://extensions` › **Developer mode** › **Load unpacked** › the folder shown.
3. Refresh any open YouTube tabs.

Step 2 is done by hand because Chrome does not allow extensions from outside its store to be installed automatically.

The setup file is not digitally signed, so Windows may show an "unknown publisher" warning. Download it only from this repository's Releases page and compare it with the SHA-256 hash given there:
```powershell
Get-FileHash .\MyTubeTool-Setup-1.2.0.exe
```

**To uninstall**, first remove the extension on `chrome://extensions`, then uninstall MyTubeTool from the Windows Apps list.

## Downloading
Click **Download** below the video, choose a quality and click **Start download**. The first time, you are asked to accept the legal notice. The file is saved to your Windows Downloads folder. Closing or refreshing the tab cancels a running download; moving to another video in the same tab does not.

- The list shows only the qualities the video really offers.
- At 1080p and below, H.264 is chosen when available, which plays everywhere. 1440p and 4K are usually AV1; use VLC if the Windows player does not open them.
- YouTube audio is usually around 130-160 kbps. A 320 kbps MP3 makes the file larger, not better.
- Shorts, the `m.` and `music.` addresses, live streams and videos that require sign-in are not supported.

## Known limitations
- Directly opened playlist links and links such as `t=60s` may start 20 seconds late or slightly more. This is a delay YouTube applies to ad blockers.
- Playback beyond 60 seconds and long seeks could not be verified in automated tests: the test browser stops at 60 seconds with "An error occurred" even with the extension turned off.
- Signed-in accounts and live streams were not tested in detail.
- On `m.` and `music.` addresses, ads are only removed and the request is not modified, so a late start is possible there too. These addresses were not tested.
- It does not update itself; when YouTube changes, it has to be fixed by hand.

## If it breaks
First turn it off with the extension button and try again. If the extension is the cause:
- Ads appear: `REKLAM_ALANLARI` in `eklenti/kurallar.js`.
- Videos start late or show an error: `REKLAMSIZ_ISTEK` in the same file.
- Ad boxes remain on the page: `eklenti/gizle.css`.
- "YouTube refused the download": run **MyTubeTool › Update download tool** from the Start menu. It downloads the latest official yt-dlp release.
- "The download helper is not registered": run setup again, then close and reopen Chrome.

Source for current values: uBlock uAssets `filters/quick-fixes.txt`. After a change, reload the extension on `chrome://extensions`.

## For developers
| Path | Purpose |
|---|---|
| `eklenti/` | The Chrome extension. Ad rules are in `kurallar.js`, the download panel in `indir.js` |
| `eklenti/_locales/` | Turkish and English texts |
| `yardimci/` | Local helper that runs yt-dlp (Chrome native messaging) |
| `kurulum/` | Setup source and the illustrated guide |
| `test/` | Unit tests: `node --test test/*.test.js` |
| `TASARIM.md` | Design decisions (in Turkish) |

Code comments are in Turkish. To build the setup file, compile `kurulum/kurulum.iss` with [Inno Setup](https://jrsoftware.org/isinfo.php) 7.1 or later; the result is in `kurulum/cikti/`. For a new version, change the number in both `eklenti/manifest.json` and `kurulum/kurulum.iss`.

## About
MyTubeTool was developed by **Fırat AKTÜRK**. It is not affiliated with YouTube or Google; YouTube is a trademark of Google LLC.

## License
[GNU GPL-3.0](LICENSE). © 2026 Fırat AKTÜRK

## Sources
The code was written for this project. Field names and the request value were adapted from [uBlock uAssets](https://github.com/uBlockOrigin/uAssets) (GPL-3.0, 335b488); hiding selectors and two network addresses from [EasyList](https://easylist.to); two more hiding selectors from the [Anti-circumvention list](https://github.com/abp-filters/abp-filters-anti-cv).

The download tools are not in this repository. They are downloaded from their publishers during setup and their SHA-256 hashes are verified: [yt-dlp](https://github.com/yt-dlp/yt-dlp) 2026.12.12, [ffmpeg](https://github.com/GyanD/codexffmpeg) 9.1 (gyan.dev build, GPL-3.0), [Node.js](https://nodejs.org) 26.15.1.
