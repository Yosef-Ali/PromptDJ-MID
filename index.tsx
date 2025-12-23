
/**
 * @fileoverview Control real time music with a MIDI controller
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PlaybackState, Prompt } from './types';
// Fixed: Always use import {GoogleGenAI} from "@google/genai"; and removed invalid types
import { GoogleGenAI } from '@google/genai';
import { PromptDjMidi } from './components/PromptDjMidi';
import { ToastMessage } from './components/ToastMessage';
import { LiveMusicHelper } from './utils/LiveMusicHelper';
import { AudioAnalyser } from './utils/AudioAnalyser';

// Fixed: Initialization with named parameter
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'lyria-realtime-exp';

function main() {
  const initialPrompts = buildInitialPrompts();

  // Fixed: Instantiating and ensuring it's treated as a Node for appendChild
  const pdjMidi = new PromptDjMidi(initialPrompts) as any as Node;
  document.body.appendChild(pdjMidi);

  const toastMessage = new ToastMessage() as any as Node;
  document.body.appendChild(toastMessage);

  const liveMusicHelper = new LiveMusicHelper(ai, model);
  liveMusicHelper.setWeightedPrompts(initialPrompts);

  const audioAnalyser = new AudioAnalyser(liveMusicHelper.audioContext);
  liveMusicHelper.extraDestination = audioAnalyser.node;

  (pdjMidi as any).addEventListener('prompts-changed', ((e: Event) => {
    const customEvent = e as CustomEvent<Map<string, Prompt>>;
    const prompts = customEvent.detail;
    liveMusicHelper.setWeightedPrompts(prompts);
  }));

  (pdjMidi as any).addEventListener('play-pause', () => {
    liveMusicHelper.playPause();
  });

  liveMusicHelper.addEventListener('playback-state-changed', ((e: Event) => {
    const customEvent = e as CustomEvent<PlaybackState>;
    const playbackState = customEvent.detail;
    (pdjMidi as any).playbackState = playbackState;
    playbackState === 'playing' ? audioAnalyser.start() : audioAnalyser.stop();
  }));

  liveMusicHelper.addEventListener('filtered-prompt', ((e: Event) => {
    const customEvent = e as CustomEvent<any>;
    const filteredPrompt = customEvent.detail;
    (toastMessage as any).show(filteredPrompt.filteredReason!)
    (pdjMidi as any).addFilteredPrompt(filteredPrompt.text!);
  }));

  const errorToast = ((e: Event) => {
    const customEvent = e as CustomEvent<string>;
    const error = customEvent.detail;
    (toastMessage as any).show(error);
  });

  liveMusicHelper.addEventListener('error', errorToast);
  (pdjMidi as any).addEventListener('error', errorToast);

  audioAnalyser.addEventListener('audio-level-changed', ((e: Event) => {
    const customEvent = e as CustomEvent<number>;
    const level = customEvent.detail;
    (pdjMidi as any).audioLevel = level;
  }));

}

function buildInitialPrompts() {
  // Set default active prompts for an instant Tizita sound
  const startingPrompts = ['Tizita Blues', 'Ethio-Jazz', 'Krar Melody'];

  const prompts = new Map<string, Prompt>();

  for (let i = 0; i < DEFAULT_PROMPTS.length; i++) {
    const promptId = `prompt-${i}`;
    const prompt = DEFAULT_PROMPTS[i];
    const { text, color } = prompt;
    prompts.set(promptId, {
      promptId,
      text,
      weight: startingPrompts.includes(text) ? 1 : 0,
      cc: i,
      color,
    });
  }

  return prompts;
}

const DEFAULT_PROMPTS = [
  { color: '#009b3a', text: 'Tizita Blues' },
  { color: '#fed100', text: 'Ethio-Jazz' },
  { color: '#e8112d', text: 'Krar Melody' },
  { color: '#009b3a', text: 'Mulatu Style' },
  { color: '#fed100', text: 'Azmari Beat' },
  { color: '#e8112d', text: 'Masenqo Rhythm' },
  { color: '#009b3a', text: 'Washint Flute' },
  { color: '#fed100', text: 'Addis Soul' },
  { color: '#e8112d', text: 'Rolling 6/8' },
  { color: '#009b3a', text: 'Vintage Horns' },
  { color: '#fed100', text: 'Pentatonic Bass' },
  { color: '#e8112d', text: 'Dahlak Groove' },
  { color: '#009b3a', text: 'Nostalgic Strings' },
  { color: '#fed100', text: 'Tezeta Minor' },
  { color: '#e8112d', text: 'Hedar Groove' },
  { color: '#009b3a', text: 'Desert Blues' },
];

main();
