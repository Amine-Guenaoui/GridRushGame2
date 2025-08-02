import { useEffect, useRef } from 'react';

// Web Audio API based retro sound generator
class RetroSoundGenerator {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
    this.init();
  }

  init() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.3; // Master volume
      this.masterGain.connect(this.audioContext.destination);
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
    }
  }

  // Resume audio context (required for user interaction)
  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  // Generate a simple tone
  playTone(frequency, duration, type = 'square', volume = 0.5) {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  // Player movement sound
  playMoveSound() {
    this.resume();
    this.playTone(220, 0.1, 'square', 0.3);
  }

  // Goal reached sound
  playGoalSound() {
    this.resume();
    // Ascending arpeggio
    this.playTone(262, 0.15, 'square', 0.4); // C
    setTimeout(() => this.playTone(330, 0.15, 'square', 0.4), 100); // E
    setTimeout(() => this.playTone(392, 0.15, 'square', 0.4), 200); // G
    setTimeout(() => this.playTone(523, 0.3, 'square', 0.4), 300); // C high
  }

  // Enemy hit sound
  playHitSound() {
    this.resume();
    // Descending harsh sound
    this.playTone(150, 0.2, 'sawtooth', 0.5);
    setTimeout(() => this.playTone(100, 0.3, 'sawtooth', 0.4), 100);
  }

  // Game over sound
  playGameOverSound() {
    this.resume();
    // Dramatic descending sequence
    this.playTone(220, 0.4, 'square', 0.5);
    setTimeout(() => this.playTone(196, 0.4, 'square', 0.5), 300);
    setTimeout(() => this.playTone(175, 0.4, 'square', 0.5), 600);
    setTimeout(() => this.playTone(147, 0.8, 'square', 0.5), 900);
  }

  // Level up sound
  playLevelUpSound() {
    this.resume();
    // Triumphant ascending sequence
    this.playTone(262, 0.2, 'square', 0.4);
    setTimeout(() => this.playTone(330, 0.2, 'square', 0.4), 150);
    setTimeout(() => this.playTone(392, 0.2, 'square', 0.4), 300);
    setTimeout(() => this.playTone(523, 0.2, 'square', 0.4), 450);
    setTimeout(() => this.playTone(659, 0.4, 'square', 0.4), 600);
  }

  // Menu navigation sound
  playMenuSound() {
    this.resume();
    this.playTone(330, 0.1, 'square', 0.3);
  }

  // Arrow rotation tick (subtle)
  playArrowTick() {
    this.resume();
    this.playTone(880, 0.02, 'square', 0.1);
  }

  // Trap/beam activation sound
  playTrapSound() {
    this.resume();
    this.playTone(100, 0.3, 'sawtooth', 0.4);
    setTimeout(() => this.playTone(150, 0.2, 'sawtooth', 0.3), 100);
  }
}

const SoundManager = ({ onSoundReady }) => {
  const soundGeneratorRef = useRef(null);

  useEffect(() => {
    soundGeneratorRef.current = new RetroSoundGenerator();
    if (onSoundReady) {
      onSoundReady(soundGeneratorRef.current);
    }
  }, [onSoundReady]);

  return null; // This component doesn't render anything
};

export default SoundManager;
export { RetroSoundGenerator };

