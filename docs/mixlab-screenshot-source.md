# MixLab product screenshot source

The product screenshot uses the current editor components with demonstration project data. It does not contain customer data.

The selected `Demo Mix.wav` waveform and frequency response both come from `frontend/static/demo-track.wav` in `transientlab-kr/MixLab`, revision `71fc89ca2adeada9e2ee8c2dc9d1811f49580bbf` (`fix/guest-root-landing`). This is the refreshed landing-demo WAV, not the older file still served by the production MixLab landing page.

- Source SHA-256: `c98573f47c23aed4a70db88f3b0fd808bd16f6e2053cf65f900213ac7dc90e49`
- Format: 48,000 Hz, stereo, 24-bit PCM WAV.
- Duration: 10 seconds.
- Waveform: 1,800 minimum/maximum buckets from the full mono downmix.
- Spectrum: mean power of ten overlapping 8,192-point Hann-window FFTs from the same mono downmix, between 3 and 4 seconds. The editor applies its displayed 3 dB/octave slope and curve smoothing.
- The refreshed source has measurable high-frequency energy through 20 kHz. No high-frequency content was added to change the appearance.

The spectrum is a fixed demonstration analysis, not a live measurement of a customer session. Track versions, other track names, avatars, and feedback are illustrative UI context. The original recording title and licensing provenance are not recorded in the source metadata; this change does not publish the audio file itself.
