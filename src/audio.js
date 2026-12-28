/** PCM/WAV helpers and validation for the SenseVoice input contract. */
export const STT_SAMPLE_RATE = 16000;
export const STT_CHANNELS = 1;
export const MAX_PCM_BYTES = 3900000;

export function wavHeader(pcmBytes, sampleRate = STT_SAMPLE_RATE, channels = STT_CHANNELS) {
  if (!Number.isInteger(pcmBytes) || pcmBytes < 0 || pcmBytes % 2 !== 0) throw new Error('PCM 长度必须是偶数');
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii'); header.writeUInt32LE(36 + pcmBytes, 4);
  header.write('WAVE', 8, 'ascii'); header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * channels * 2, 28);
  header.writeUInt16LE(channels * 2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36, 'ascii'); header.writeUInt32LE(pcmBytes, 40);
  return header;
}
export function pcm16ToWav(pcm, sampleRate = STT_SAMPLE_RATE) {
  const bytes = Buffer.isBuffer(pcm) ? pcm : Buffer.from(pcm);
  if (bytes.length === 0) throw new Error('没有收到音频数据');
  if (bytes.length % 2 !== 0) throw new Error('音频 PCM 数据长度无效');
  if (bytes.length > MAX_PCM_BYTES) throw new Error('这段录音太长，请缩短后再试');
  return Buffer.concat([wavHeader(bytes.length, sampleRate, 1), bytes]);
}
export function pcmBytesToMs(bytes, sampleRate = 24000) { return Math.max(0, Math.round(bytes / 2 / sampleRate * 1000)); }
export function decodeBase64Pcm(input) {
  if (typeof input !== 'string' || input.length === 0) throw new Error('没有收到音频数据');
  const normalized = input.replace(/^data:audio\/[^;]+;base64,/, '');
  if (!/^[A-Za-z0-9+/=\s]+$/.test(normalized)) throw new Error('音频数据不是有效的 base64');
  return Buffer.from(normalized, 'base64');
}
