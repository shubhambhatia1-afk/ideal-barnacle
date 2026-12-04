// BGM (toggled by the `bgm` input prop) + the central SFX table. Scene components hold no audio.
import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { SFX, duckAt } from './sfx';
import { DURATION, FPS, MUSIC_START_SEC, OUTPUT_AUDIO_OFFSET_F } from './timeline';

const BGM_VOLUME = 0.42;

export const Soundtrack: React.FC<{ bgm: boolean }> = ({ bgm }) => (
  <>
    {bgm && (
      <Audio
        src={staticFile('audio/bgm/g-eazy-nba-type.mp3')}
        // start the file at song beat 18, early by the measured output offset
        trimBefore={Math.round(MUSIC_START_SEC * FPS + OUTPUT_AUDIO_OFFSET_F)}
        volume={(f) => BGM_VOLUME * duckAt(f) * interpolate(f, [0, 3, DURATION - 24, DURATION - 1], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
      />
    )}
    {SFX.map((c, i) => {
      const dur = c.durationInFrames;
      return (
        <Sequence key={i} from={c.from} durationInFrames={dur} name={`sfx · ${c.note}`} layout="none">
          <Audio
            src={staticFile(`audio/sfx/${c.src}`)}
            trimBefore={c.trim ? Math.round(c.trim * FPS) : undefined}
            volume={(f) => (dur && c.fadeOut ? c.volume * interpolate(f, [dur - c.fadeOut, dur], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : c.volume)}
          />
        </Sequence>
      );
    })}
  </>
);
