// Downmix by selecting the first channel and average into 16 kHz PCM blocks.
// Audio outputs remain silent. Nothing is recorded or played through speakers.
class LocalSpeechMic extends AudioWorkletProcessor {
  constructor(){
    super()
    this.buf=new Int16Array(800)
    this.pos=this.phase=this.sum=this.count=0
  }
  process(inputs){
    const samples=inputs[0]?.[0]
    if(!samples)return true
    for(const s of samples){
      this.phase+=16000
      this.sum+=s
      this.count++
      if(this.phase>=sampleRate){
        this.phase-=sampleRate
        this.buf[this.pos++]=Math.round(32767*Math.max(-1,Math.min(1,this.sum/this.count)))
        this.sum=this.count=0
        if(this.pos===this.buf.length){
          this.port.postMessage(this.buf,[this.buf.buffer])
          this.buf=new Int16Array(800)
          this.pos=0
        }
      }
    }
    return true
  }
}
registerProcessor('lehari-mic',LocalSpeechMic)
