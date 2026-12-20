# Base (base/)

[中文](README.md) | English | [日本語](README.ja.md)
Translated from the Chinese version (as of 2026-10-29).

Agents that belong to no series: my-agent is the official scaffold sample, glasses-benchmark is a full-function self-check of the glasses, stream-probe probes the continuous video stream, storage-probe probes local storage, qr-capacity-probe probes QR code capacity, sim-gap-probe probes what the simulator cannot measure, and dabiaoge is the glasses-side client for a general-purpose message tunnel.

- [my-agent](my-agent/) — The official scaffold sample; tap to toggle the greeting between Chinese and English
- [glasses-benchmark](glasses-benchmark/) — Full self-check of the glasses; runs 21 checks in one pass and reports the results
- [stream-probe](stream-probe/) — Continuous video-stream probe; measures frame-grab rate, recording bitrate, and frame-to-LLM latency
- [storage-probe](storage-probe/) — Local storage probe; measures roundtrip, capacity and quota across the three on-device stores
- [qr-capacity-probe](qr-capacity-probe/) — QR capacity probe; measures the text-capacity boundary of QR codes at all four error-correction levels, on the encode side and the read-back side
- [sim-gap-probe](sim-gap-probe/) — Sim-gap probe; eleven stations measure device-only numbers (heading, nod, stability, camera, GPS, TTS, ASR, LLM, microphone, storage, temple keys)
- [dabiaoge](dabiaoge/) — Dabiaoge: the glasses client for a general-purpose message tunnel; ask out loud, read the answer on screen

For the full list, see the Agent index at the end of the [root README](../README.md).
