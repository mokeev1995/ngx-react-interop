/** Reads a Web `ReadableStream` of UTF-8 bytes to a string (Node and edge runtimes alike). */
export async function readStream(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let html = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      return html + decoder.decode();
    }
    html += decoder.decode(value, { stream: true });
  }
}
