# Agent Zero for Android

<p align="center"><img src="assets/agent-zero-android-banner.svg" alt="Agent Zero for Android" width="100%"></p>

**[Get Agent Zero 1.10](https://github.com/ResearchForumOnline/talktoai-code-android/releases/tag/v1.10-android)** · [Setup guide](https://android.talktoai.org/#setup) · [SHA-256 checksums](#sha-256)

Chat offline, compare two answers and find the exact lines in your notes that support a claim. Start without an account or API key.

## New in 1.10

Agent Zero now catches a local model repeating a short greeting at the start of an answer. If the model says “I’m Agent Zero.” four times, you see the first copy and a notice. Three short greetings alone do not trigger this check.

The [ZMath Code](https://github.com/ResearchForumOnline/ZMath-Code) check runs on your phone. It still lets you ask for repetition and skips code examples and cloud replies. The direct edition also uses ZMath to compare version numbers when you check for updates.

## Install on Android 7 or later

| Installer | Devices | Offline model |
| --- | --- | --- |
| [Small APK · 23.6 MB](https://github.com/ResearchForumOnline/talktoai-code-android/releases/download/v1.10-android/Agent-Zero-Android-1.10-arm64.apk) | ARM64 phones | Download SmolLM separately when you choose it. The 167 MB download can resume. |
| [Full APK · 159.6 MB](https://github.com/ResearchForumOnline/talktoai-code-android/releases/download/v1.10-android/Agent-Zero-Android-1.10.apk) | ARM64 and x86-64 | SmolLM included. Leave an extra 167 MB free for setup. |

Already installed from this site or GitHub? Open the 1.10 APK and choose **Update**. Keep the existing installation. If Android cannot install the package, [check your saved APK on this device](https://android.talktoai.org/#verify) or compare the file with the [checksums below](#sha-256).

## Try it

1. Enter “Remember that the ferry leaves at noon.” Open **Library → Find evidence** and search for “ferry”. You'll see the source and line number, even without a model.
2. Ask a question with a local model. Try a second reply, compare how long each took and restore the first if you prefer it.
3. Search your saved chats by title, text or model. Copy code or export a conversation as Markdown. Anyone with the exported file can read it.
4. For longer tasks, open **Models** and choose OpenZero Qwen3 1.7B Q4_K_M (1.1 GB), or import a compatible GGUF model.

## Get future updates

Open **Settings → App updates → Check for updates**. You can also turn on **Check on launch, once a day**. The direct edition checks GitHub for newer stable releases, verifies the file size, SHA-256, app identity and signing certificate, then checks the saved copy. Open the verified APK in Files and choose **Update**.

The Google Play edition uses Play for updates. The editions have separate storage. To move chats and notes between them on Android 8 or newer, use an encrypted backup in **Library** and keep the passphrase safe. Set up models and cloud keys separately.

## Privacy

Local chat and library search run on the phone. Update checks contact GitHub without sending chats, notes or API keys. If you enable a cloud provider, it receives the prompts and attached excerpts you send and recent turns from that provider and model. Saved library content stays out of cloud requests. Read the [privacy policy](https://talktoai-reports.seotraining1.workers.dev/privacy).

## SHA-256

```text
5185d8d6bf8c1165175241437e9b3953cd97ab1b230a1675e66e06ffc0b83e66  Agent-Zero-Android-1.10-arm64.apk
71eb1f486e1fe63db86986eef8e23dab4c00c89efd8f5c9919c3ba3823f66bc7  Agent-Zero-Android-1.10.apk
```

[TalkToAI support](https://talktoai.org/support/) · [Desktop app](https://talktoai.org/talktoai-code/) · QUANTUMENCRYPTION1 LTD, England and Wales, 17308890
