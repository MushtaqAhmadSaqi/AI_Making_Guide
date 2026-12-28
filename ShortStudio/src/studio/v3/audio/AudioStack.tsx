import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';

export interface StemEntry {
  src: string;
  startSec: number;
  volume?: number;
}

export interface AudioStackProps {
  /** Final mastered stereo WAV/MP3 (preferred for final export). */
  masterSrc?: string;
  masterVolume?: number;
  /** Optional individual stems for preview debugging when no master is passed. */
  stems?: readonly StemEntry[];
}

export const AudioStack: React.FC<AudioStackProps> = ({masterSrc, masterVolume = 1, stems}) => {
  const {fps} = useVideoConfig();

  if (masterSrc) {
    return (
      <Audio
        src={masterSrc.startsWith('http') ? masterSrc : staticFile(masterSrc)}
        volume={masterVolume}
      />
    );
  }

  if (!stems?.length) return null;

  return (
    <>
      {stems.map((stem, idx) => (
        <Sequence key={idx} from={Math.max(0, Math.round(stem.startSec * fps))}>
          <Audio
            src={stem.src.startsWith('http') ? stem.src : staticFile(stem.src)}
            volume={stem.volume ?? 1}
          />
        </Sequence>
      ))}
    </>
  );
};
