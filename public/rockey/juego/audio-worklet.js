class AudioProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const inputData = inputs[0][0];
    if (!inputData || !this.port) return true;

    const float32 = new Float32Array(inputData.length);
    for (let i = 0; i < inputData.length; i++) {
      float32[i] = Math.max(-1, Math.min(1, inputData[i]));
    }

    this.port.postMessage({ float32 });
    return true;
  }
}

registerProcessor('audio-processor', AudioProcessor);
