/**
 * 純前端零後端音訊與語音導覽控制器 (100% 支援 GitHub Pages 靜態託管)
 * - 語音導覽：使用瀏覽器原生 Web Speech API (zh-TW 台灣中文語音)
 * - 城市配樂：使用 Web Audio API 合成柔和溫暖的五聲音階療癒背景旋律，語音播報時自動降音 (ducking)
 */

export function createAudioController() {
  let voiceEnabled = false; // 預設關閉自動語音，讓使用者依需求點擊開啟或手動播放
  let speechState = 'idle';
  let bgmPlaying = false;
  let audioCtx = null;
  let bgmGain = null;
  let bgmTimer = null;

  // 柔和療癒 C 大調五聲音階頻率 (Hz)
  const NOTES = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
  let noteStep = 0;

  function playSoftNote() {
    if (!bgmPlaying || !audioCtx || !bgmGain) return;
    const now = audioCtx.currentTime;
    const freq = NOTES[(noteStep * 3 + (noteStep % 2)) % NOTES.length];
    noteStep++;

    const osc = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.06, now + 0.25);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(env);
    env.connect(bgmGain);
    osc.start(now);
    osc.stop(now + 2.5);
  }

  function setBgmVolume(target) {
    if (bgmGain && audioCtx) {
      bgmGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.2);
    }
  }

  async function toggleBgm() {
    if (bgmPlaying) {
      bgmPlaying = false;
      if (bgmTimer) clearInterval(bgmTimer);
      bgmTimer = null;
      setBgmVolume(0.0001);
      return false;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      bgmGain = audioCtx.createGain();
      bgmGain.gain.value = 0.25;
      bgmGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    bgmPlaying = true;
    setBgmVolume(speechState === 'playing' ? 0.06 : 0.25);
    playSoftNote();
    bgmTimer = setInterval(playSoftNote, 1350);
    return true;
  }

  function stopSpeech(onState) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    speechState = 'idle';
    if (bgmPlaying) setBgmVolume(0.25);
    if (onState) onState('idle');
  }

  function speak(_id, text, onState) {
    if (!('speechSynthesis' in window)) {
      speechState = 'error';
      if (onState) onState('error');
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.rate = 1.04;
    utter.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice = voices.find((v) => v.lang.includes('zh-TW') || v.lang.includes('zh_TW'))
      || voices.find((v) => v.lang.toLowerCase().includes('zh'));
    if (zhVoice) utter.voice = zhVoice;

    utter.onstart = () => {
      speechState = 'playing';
      if (bgmPlaying) setBgmVolume(0.06); // Duck BGM while narrating
      if (onState) onState('playing');
    };
    utter.onend = () => {
      speechState = 'idle';
      if (bgmPlaying) setBgmVolume(0.25);
      if (onState) onState('idle');
    };
    utter.onerror = () => {
      speechState = 'idle';
      if (bgmPlaying) setBgmVolume(0.25);
      if (onState) onState('idle');
    };

    speechState = 'playing';
    if (onState) onState('playing');
    window.speechSynthesis.speak(utter);
  }

  return {
    toggleBgm,
    speak,
    stopSpeech,
    isVoiceEnabled: () => voiceEnabled,
    setVoiceEnabled: (v) => { voiceEnabled = Boolean(v); },
    getSpeechState: () => speechState
  };
}
