"""Local speech recognition. Only raw mono 16 kHz PCM via stdin, no files or network."""
from pathlib import Path
import json
import os
import struct
import sys
import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.tokenizer import Tokenizer


def load():
    root = Path.home()/'.cache/huggingface/hub/models--deepdml--faster-whisper-large-v3-turbo-ct2/snapshots'
    required = ('model.bin','config.json','tokenizer.json','preprocessor_config.json')
    locations = [Path(os.environ['LEHARI_MODEL'])] if os.environ.get('LEHARI_MODEL') else sorted(root.glob('*'), reverse=True)
    for snapshot in locations:
        if all((snapshot / f).is_file() for f in required):
            # Float32 uses Accelerate more efficiently on this Mac than CPU int8.
            model = WhisperModel(str(snapshot), device='cpu', compute_type='float32',
                                 cpu_threads=4, local_files_only=True)
            decoders = []
            for lang in ('hr', 'en'):
                tokenizer = Tokenizer(model.hf_tokenizer, True, language=lang, task='transcribe')
                prompt = model.get_prompt(tokenizer, [], without_timestamps=True)
                decoders.append((model, tokenizer, prompt))
            return decoders
    raise FileNotFoundError('Nema lokalnog modela Whisper large-v3-turbo.')


def transcribe(engine, raw):
    audio = np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768
    if len(audio)<6400 or np.max(np.abs(audio))<0.004:
        return ''
    model, tokenizer, prompt = engine
    # Encode only the moving window + a short tail, not 30s of padding.
    features = model.feature_extractor(audio, padding=8000)
    if features.shape[1] % 2:
        features = np.pad(features,((0,0),(0,1)))
    encoded = model.encode(features)
    output = model.model.generate(encoded, [prompt], beam_size=1, max_length=38,
                                  no_repeat_ngram_size=3, return_no_speech_prob=True)[0]
    if output.no_speech_prob > .88:
        return ''
    return tokenizer.decode(output.sequences_ids[0]).strip()


if __name__ == '__main__':
    model = load()
    print('{"ready":true}', flush=True)
    while header := sys.stdin.buffer.read(5):
        length, lang = struct.unpack('<IB', header)
        if lang>1 or length%2 or not 0<length<=160000:
            break
        raw = sys.stdin.buffer.read(length)
        if len(raw)!=length:
            break
        print(json.dumps({'text':transcribe(model[lang], raw)}),flush=True)
        del raw
