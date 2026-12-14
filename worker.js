export default {
  async fetch() {
    return new Response("ZULFIKAR MEDIA API OK", {
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }
};
