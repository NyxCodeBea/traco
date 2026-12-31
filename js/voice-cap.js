// captura do microfone para a conversa por voz (arquivo próprio: a proteção da página não deixa carregar código de blob)
class Cap extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice(0)); return true; } }
registerProcessor('cap', Cap);
