# Playback Overview

## Entry points

Playback behavior is coordinated in `src/services/playbackManager/`.
Key files include:

- `0_usePlayback.tsx`: playback lifecycle hook
- `1_updateRegionPlayback.tsx`: per-region audio/midi play/stop logic
- `3_handleMetronome.tsx`: metronome scheduling and trigger logic
- `TonePlayer.ts`: wrapper utility for creating/connecting Tone nodes

## Playback model

- Audio regions map to Tone `Player` instances.
- MIDI events map to Tone synth instances (trigger attack/release by time range).
- Active players are tracked in refs from `PlaybackContext`.

## Timing logic

- Uses ms-based timeline positions from contexts.
- Region playback checks visible playable bounds:
  - start: `startMs + truncStart`
  - end: `endMs - truncEnd`
- Jump detection resets currently playing nodes to avoid stale playback.

## Contributor notes

- Keep stop/dispose behavior symmetrical for all node creation paths.
- If you add effects/destinations, route through shared playback wrappers/utilities.
- Update this doc when playback node ownership or scheduling rules change.
