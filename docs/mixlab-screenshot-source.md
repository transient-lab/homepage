# MixLab product screenshot source

The product screenshot uses the current editor components with demonstration project data. It does not contain customer data.

The selected `Demo Mix.wav` waveform and frequency response both come from `frontend/static/demo-track.wav` in `transientlab-kr/MixLab`, revision `e29b7e8d156f5734bfe39acdc6b1a8ea3fb08934`.

- Source SHA-256: `2c76226e3a049041812f85bcc259028d982c282201ac9e9a96414ee1eb74a8e3`
- Format: 48,000 Hz, stereo, 16-bit PCM WAV.
- Duration: 11.6748125 seconds.
- Waveform: 1,800 minimum/maximum buckets from the full mono downmix.
- Spectrum: mean power of ten overlapping 8,192-point Hann-window FFTs from the same mono downmix, between 3 and 4 seconds. The editor applies its displayed 3 dB/octave slope and curve smoothing.
- The source has very little energy above 16 kHz. No high-frequency content was added to change the appearance.

The spectrum is a fixed demonstration analysis, not a live measurement of a customer session. Track versions, other track names, avatars, and feedback are illustrative UI context. The original recording title and licensing provenance are not recorded in the source metadata; this change does not publish the audio file itself.
