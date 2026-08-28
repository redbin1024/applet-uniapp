function isContinuationByte(value) {
  return (value & 0xC0) === 0x80;
}

function sequenceLength(firstByte) {
  if (firstByte <= 0x7F) return 1;
  if (firstByte >= 0xC2 && firstByte <= 0xDF) return 2;
  if (firstByte >= 0xE0 && firstByte <= 0xEF) return 3;
  if (firstByte >= 0xF0 && firstByte <= 0xF4) return 4;
  return 1;
}

function completeByteLength(bytes) {
  if (!bytes.length) return 0;
  let sequenceStart = bytes.length - 1;
  while (sequenceStart >= 0 && isContinuationByte(bytes[sequenceStart])) {
    sequenceStart -= 1;
  }
  if (sequenceStart < 0) return 0;
  const expectedLength = sequenceLength(bytes[sequenceStart]);
  const availableLength = bytes.length - sequenceStart;
  return expectedLength > availableLength ? sequenceStart : bytes.length;
}

function appendCodePoint(parts, codePoint) {
  if (codePoint <= 0xFFFF) {
    parts.push(String.fromCharCode(codePoint));
    return;
  }
  const offset = codePoint - 0x10000;
  parts.push(String.fromCharCode(
    0xD800 + (offset >> 10),
    0xDC00 + (offset & 0x3FF)
  ));
}

function decodeBytes(bytes) {
  const parts = [];
  let index = 0;
  while (index < bytes.length) {
    const first = bytes[index];
    if (first <= 0x7F) {
      parts.push(String.fromCharCode(first));
      index += 1;
      continue;
    }

    const second = bytes[index + 1];
    if (first >= 0xC2 && first <= 0xDF && isContinuationByte(second)) {
      appendCodePoint(parts, ((first & 0x1F) << 6) | (second & 0x3F));
      index += 2;
      continue;
    }

    const third = bytes[index + 2];
    const validThreeBytePrefix = (
      (first === 0xE0 && second >= 0xA0 && second <= 0xBF)
      || (first >= 0xE1 && first <= 0xEC && isContinuationByte(second))
      || (first === 0xED && second >= 0x80 && second <= 0x9F)
      || (first >= 0xEE && first <= 0xEF && isContinuationByte(second))
    );
    if (validThreeBytePrefix && isContinuationByte(third)) {
      appendCodePoint(parts,
        ((first & 0x0F) << 12) | ((second & 0x3F) << 6) | (third & 0x3F));
      index += 3;
      continue;
    }

    const fourth = bytes[index + 3];
    const validFourBytePrefix = (
      (first === 0xF0 && second >= 0x90 && second <= 0xBF)
      || (first >= 0xF1 && first <= 0xF3 && isContinuationByte(second))
      || (first === 0xF4 && second >= 0x80 && second <= 0x8F)
    );
    if (validFourBytePrefix
      && isContinuationByte(third)
      && isContinuationByte(fourth)) {
      appendCodePoint(parts,
        ((first & 0x07) << 18)
        | ((second & 0x3F) << 12)
        | ((third & 0x3F) << 6)
        | (fourth & 0x3F));
      index += 4;
      continue;
    }

    parts.push('\uFFFD');
    index += 1;
  }
  return parts.join('');
}

function createUtf8StreamDecoder() {
  let pendingBytes = new Uint8Array(0);

  return {
    decode(chunk, options = {}) {
      const incoming = chunk ? new Uint8Array(chunk) : new Uint8Array(0);
      const bytes = new Uint8Array(pendingBytes.length + incoming.length);
      bytes.set(pendingBytes);
      bytes.set(incoming, pendingBytes.length);

      const stream = options.stream === true;
      const completeLength = stream ? completeByteLength(bytes) : bytes.length;
      const completeBytes = bytes.subarray(0, completeLength);
      pendingBytes = stream
        ? bytes.slice(completeLength)
        : new Uint8Array(0);
      return decodeBytes(completeBytes);
    },
  };
}

module.exports = {
  createUtf8StreamDecoder,
};
