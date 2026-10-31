# MixLab product screenshot source

The product screenshot uses the current editor components with demonstration project data. It does not contain customer data.

The selected `Full Mix.wav` waveform and frequency response come from the same full-length mix of five local demo stems in `assets/audio/MixLab Demo tracks/after/`: `00_vocal_MX.wav`, `01_drum_MX.wav`, `02_bass_MX.wav`, `03_guitar_MX.wav`, and `04_other_MX.wav`.

- Mixed WAV SHA-256: `5920884bd6bcf5119ab0994c005b4c1e6214a0a472fd07ca343b63f3dfb1a2f9`.
- Mix: sum the five aligned stems with equal weights, then apply a fixed gain of 0.2. No limiter, EQ, or dynamic processing is applied. The original stems are unchanged.
- Format: 44,100 Hz, stereo, 24-bit PCM WAV.
- Duration: 142.21061224489796 seconds.
- Waveform: 1,800 minimum/maximum buckets from the full mono downmix, normalized to a display peak of 0.95. This only changes the visual scale, not the audio or spectrum levels.
- Spectrum: mean power of nine overlapping 8,192-point Hann-window FFTs from the same mono downmix, between 45 and 46 seconds. The editor applies its displayed 3 dB/octave slope and curve smoothing.
- No high-frequency content was added to change the appearance.

The spectrum is a fixed demonstration analysis, not a live measurement of a customer session. Track versions, avatars, and feedback are illustrative UI context. The original recording title and licensing provenance are not recorded in the source metadata; this change does not publish the audio file itself.
