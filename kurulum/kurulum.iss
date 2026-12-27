; MyTubeTool kurulumu (Inno Setup 7.1 veya üstü).
; Üretmek için: ISCC.exe kurulum\kurulum.iss  →  kurulum\cikti\
; İndirilen araçların sürümü ve SHA-256 özeti sabittir; özet tutmazsa kurulum durur.

#define Surum "1.2.0"
#define YtDlp "2026.12.12"
#define Ffmpeg "9.1"
#define Node "26.15.1"

[Setup]
AppId={{B1D4A7E3-92C6-4F0B-8A35-7E61C09D5F28}
AppName=MyTubeTool
AppVersion={#Surum}
AppVerName=MyTubeTool {#Surum}
AppPublisher=Fırat AKTÜRK
AppCopyright=© 2026 Fırat AKTÜRK
VersionInfoVersion={#Surum}
DefaultDirName={localappdata}\Programs\MyTubeTool
DefaultGroupName=MyTubeTool
DisableProgramGroupPage=yes
DisableDirPage=auto
; Yönetici izni istenmez; yalnızca geçerli kullanıcıya kurulur.
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
; Dil penceresi her zaman gösterilir; Windows dili önceden seçilidir.
ShowLanguageDialog=yes
SetupIconFile=simge.ico
UninstallDisplayIcon={app}\kurulum\simge.ico
ArchiveExtraction=enhanced
WizardStyle=modern dynamic
OutputDir=cikti
OutputBaseFilename=MyTubeTool-Setup-{#Surum}

[Languages]
; İlk sıradaki dil, Windows dili desteklenmiyorsa kullanılır.
Name: "en"; MessagesFile: "compiler:Default.isl"; LicenseFile: "..\eklenti\kosullar.en.txt"
Name: "tr"; MessagesFile: "compiler:Languages\Turkish.isl"; LicenseFile: "..\eklenti\kosullar.tr.txt"

[CustomMessages]
en.RehberDosyasi=guide.html
tr.RehberDosyasi=rehber.html
en.RehberAdi=Setup guide
tr.RehberAdi=Kurulum rehberi
en.RehberiAc=Open the guide that shows the last step
tr.RehberiAc=Son adımı gösteren rehberi aç
en.AraciGuncelle=Update download tool
tr.AraciGuncelle=İndirme aracını güncelle
en.Kaldir=Uninstall MyTubeTool
tr.Kaldir=MyTubeTool'u kaldır

[Files]
Source: "..\eklenti\*"; DestDir: "{app}\eklenti"; Excludes: "_metadata"; Flags: recursesubdirs ignoreversion
Source: "..\yardimci\*"; DestDir: "{app}\yardimci"; Excludes: "\araclar"; Flags: ignoreversion
Source: "rehber\*"; DestDir: "{app}\kurulum\rehber"; Flags: recursesubdirs ignoreversion
Source: "simge.ico"; DestDir: "{app}\kurulum"; Flags: ignoreversion
Source: "..\README*.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\LICENSE"; DestDir: "{app}"; Flags: ignoreversion

; Araçlar kurulum sırasında yayımcılarının adreslerinden indirilir.
Source: "https://github.com/yt-dlp/yt-dlp/releases/download/{#YtDlp}/yt-dlp.exe"; DestName: "yt-dlp.exe"; \
  DestDir: "{app}\yardimci\araclar"; ExternalSize: 23_676_803; \
  Hash: "4ecf269cf8d492df9a1e5c8b52658a2b531bb18cb7739045229707fa3d8c76b6"; Flags: external download ignoreversion
Source: "https://github.com/GyanD/codexffmpeg/releases/download/{#Ffmpeg}/ffmpeg-{#Ffmpeg}-essentials_build.7z"; DestName: "ffmpeg.7z"; \
  DestDir: "{tmp}\ffmpeg"; Excludes: "ffplay.exe,*.ffpreset,*.html,*.css,*.txt"; ExternalSize: 221_001_035; \
  Hash: "835b9a733445ba7a56a37a26cf7bde84e2f3ce7da2a8ec984276bb2abb1b922c"; Flags: external download extractarchive recursesubdirs ignoreversion
Source: "https://nodejs.org/dist/v{#Node}/node-v{#Node}-win-x64.7z"; DestName: "node.7z"; \
  DestDir: "{tmp}\node"; Excludes: "\node-v{#Node}-win-x64\node_modules\*,*.cmd,*.ps1,*.md"; ExternalSize: 100_682_640; \
  Hash: "0e54595ee179efcb624860f4f8c5bbca033a02ee457695e9fdaa927d160caf28"; Flags: external download extractarchive recursesubdirs ignoreversion

; Arşivlerden yalnızca gereken dosyalar alınır.
Source: "{tmp}\ffmpeg\ffmpeg-{#Ffmpeg}-essentials_build\bin\ffmpeg.exe"; DestDir: "{app}\yardimci\araclar"; ExternalSize: 110_590_976; Flags: external ignoreversion
Source: "{tmp}\ffmpeg\ffmpeg-{#Ffmpeg}-essentials_build\bin\ffprobe.exe"; DestDir: "{app}\yardimci\araclar"; ExternalSize: 110_374_912; Flags: external ignoreversion
Source: "{tmp}\ffmpeg\ffmpeg-{#Ffmpeg}-essentials_build\LICENSE"; DestName: "ffmpeg-LICENSE.txt"; DestDir: "{app}\yardimci\araclar"; ExternalSize: 35_147; Flags: external ignoreversion
Source: "{tmp}\node\node-v{#Node}-win-x64\node.exe"; DestDir: "{app}\yardimci\araclar"; ExternalSize: 100_523_336; Flags: external ignoreversion
Source: "{tmp}\node\node-v{#Node}-win-x64\LICENSE"; DestName: "node-LICENSE.txt"; DestDir: "{app}\yardimci\araclar"; ExternalSize: 159_304; Flags: external ignoreversion

[Registry]
; Yardımcıyı Chrome'a tanıtır. chrome-kaydi.json yalnızca bu eklentiye izin verir.
Root: HKCU; Subkey: "Software\Google\Chrome\NativeMessagingHosts\mytubetool.yardimci"; ValueType: string; \
  ValueData: "{app}\yardimci\chrome-kaydi.json"; Flags: uninsdeletekey

[Icons]
Name: "{group}\{cm:RehberAdi}"; Filename: "{app}\kurulum\rehber\{cm:RehberDosyasi}"
Name: "{group}\{cm:AraciGuncelle}"; Filename: "{cmd}"; Parameters: "/k """"{app}\yardimci\araclar\yt-dlp.exe"" -U"""
Name: "{group}\{cm:Kaldir}"; Filename: "{uninstallexe}"

[Run]
Filename: "{app}\kurulum\rehber\{cm:RehberDosyasi}"; Description: "{cm:RehberiAc}"; Flags: postinstall shellexec skipifsilent

[UninstallDelete]
; Chrome'un ve yt-dlp güncellemesinin sonradan oluşturdukları.
Type: filesandordirs; Name: "{app}\eklenti\_metadata"
Type: files; Name: "{app}\yardimci\araclar\yt-dlp.exe*"

[Messages]
en.FinishedLabel=The files are installed. One step is left to add the extension to Chrome: follow the guide that opens.
tr.FinishedLabel=Dosyalar kuruldu. Eklentiyi Chrome'a eklemek için bir adım kaldı: açılacak rehberi izle.
