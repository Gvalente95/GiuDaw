# Architecture Overview

## Core idea

The app is a web DAW/sequencer with React + TypeScript + Tone.js.
State is split across multiple React contexts and composed through `GlobalContext` helpers.

## Main layers

- **UI components** (`src/components/`): panel rendering, interactions, context menus, drag/resize UX.
- **Contexts** (`src/contexts/`): strongly-typed shared state and refs (Track, PianoRoll, Playback, SequencerShell, Data, etc.).
- **Services** (`src/services/`): domain logic (playback manager, key manager, project manager).
- **Models** (`src/models/`): typed data classes for tracks, regions, MIDI events, Instruments, Buses.

## Data flow (high level)

1. User action in component
2. Context state update / service call
3. Models and playback state mutate
4. UI rerenders from context

## State ownership examples

- `DataContext_Type`: tracks, regions, MIDI events and selections
- `TrackContext`: timeline zoom/scroll and track-panel refs
- `PianoRollContext`: piano-roll timing/grid refs and note selection
- `PlaybackContext`: currently playing Tone players/synths
- `SettingsContext`: global app settings (theme, snap, panel states)

## Why this matters for contributors

When adding features, first choose the correct context owner for state. Keep context contracts typed and avoid introducing duplicated state in components.
