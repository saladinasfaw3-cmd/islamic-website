/* ZULFIKAR MEDIA — optional private lock for this device only.
   Activate on the owner's device with ?private-setup=1.
   PIN hash is derived with PBKDF2; the PIN itself is never stored. */
(() => {
  "use strict";
  const KEY = "zmPrivateLockV1";
  const params = new URLSearchParams(location.search);
  const setupRequested = params.get("private-setup") === "1";
  const readConfig = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); }
    catch (_) { return null; }
  };
  const derive = async (pin, salt) => {
    if (!crypto.subtle) throw new Error("secure-crypto-unavailable");
    const enc = new TextEncoder();
    const material = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:180000,hash:"SHA-256"},material,256);
    return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2,"0")).join("");
  };
  const bytes = n => crypto.getRandomValues(new Uint8Array(n));
  const hex = a => Array.from(a,b=>b.toString(16).padStart(2,"0")).join("");
  const fromHex = s => new Uint8Array((s.match(/.{2}/g)||[]).map(x=>parseInt(x,16)));
  const style = document.createElement("style");
  style.textContent = `
    #zmPrivateGate{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:22px;background:radial-gradient(ellipse at top,#205541,#071d17 75%);font-family:Arial,sans-serif;color:#f8f4e8}
    #zmPrivateGate .zm-lock-card{width:min(100%,390px);padding:28px 23px;border:1px solid #c8a85e;border-radius:22px;background:#102e26;box-shadow:0 20px 60px #0008;text-align:center}
    #zmPrivateGate .zm-lock-logo{width:68px;height:68px;object-fit:cover;border-radius:17px;border:1px solid #c8a85e;margin-bottom:13px}
    #zmPrivateGate h2{margin:0 0 8px;color:#e8d29a;font-size:23px}
    #zmPrivateGate p{margin:0 0 17px;color:#d7e1da;font-size:14px;line-height:1.7}
    #zmPrivateGate input{display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:14px;border:1px solid #82978a;border-radius:10px;background:#fff;color:#14251e;font-size:17px}
    #zmPrivateGate button{width:100%;margin-top:10px;padding:13px;border:0;border-radius:10px;background:#e4c47b;color:#12382d;font-size:15px;font-weight:800}
    #zmPrivateGate button.secondary{background:#29483c;color:#f5e7bf;border:1px solid #668272}
    #zmPrivateGate .zm-lock-error{min-height:22px;margin-top:10px;color:#ffcfbd;font-size:13px}
    #zmPrivateLockShortcut{position:fixed;right:12px;bottom:14px;z-index:899;padding:9px 12px;border:1px solid #c8a85e;border-radius:25px;background:#10392d;color:#f8e9c4;font-weight:700}
  `;
  document.head.appendChild(style);

  function gate(mode, config) {
    const overlay = document.createElement("section");
    overlay.id = "zmPrivateGate";
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.innerHTML = `
      <div class="zm-lock-card">
        <img class="zm-lock-logo" src="zulfikar-logo-128.jpg" alt="ZULFIKAR MEDIA">
        <h2>ZULFIKAR MEDIA</h2>
        <p class="zm-lock-message"></p>
        <form autocomplete="off">
          <input class="zm-pin" type="password" autocomplete="new-password" placeholder="የይለፍ ቃል" required>
          <input class="zm-confirm" type="password" autocomplete="new-password" placeholder="የይለፍ ቃሉን ደግመው ያስገቡ" required>
          <button type="submit"></button>
          <button type="button" class="secondary zm-cancel" hidden>ተመለስ</button>
          <div class="zm-lock-error" aria-live="polite"></div>
        </form>
      </div>`;
    const form = overlay.querySelector("form");
    const pin = overlay.querySelector(".zm-pin");
    const confirm = overlay.querySelector(".zm-confirm");
    const message = overlay.querySelector(".zm-lock-message");
    const submit = overlay.querySelector('button[type="submit"]');
    const cancel = overlay.querySelector(".zm-cancel");
    const error = overlay.querySelector(".zm-lock-error");
    const isSetup = mode === "setup";
    message.textContent = isSetup ? "ይህ መቆለፊያ በዚህ ስልክ ላይ ለእርስዎ ብቻ ይሰራል። ቢያንስ 8 ቁምፊ ያለው ይለፍ ቃል ያዘጋጁ።" : "የግል መቆለፊያውን ለመክፈት ይለፍ ቃልዎን ያስገቡ።";
    confirm.hidden = !isSetup;
    submit.textContent = isSetup ? "መቆለፊያውን አዘጋጅ" : "ክፈት";
    document.body.appendChild(overlay);
    pin.focus();
    form.addEventListener("submit", async event => {
      event.preventDefault();
      error.textContent = "";
      const value = pin.value;
      if (value.length < 8) { error.textContent = "ይለፍ ቃሉ ቢያንስ 8 ቁምፊ መሆን አለበት።"; return; }
      submit.disabled = true;
      try {
        if (isSetup) {
          if (value !== confirm.value) { error.textContent = "የይለፍ ቃሎቹ አይዛመዱም።"; submit.disabled=false; return; }
          const salt = bytes(16);
          const hash = await derive(value, salt);
          localStorage.setItem(KEY, JSON.stringify({enabled:true,salt:hex(salt),hash}));
          if (setupRequested) {
            const clean = new URL(location.href); clean.searchParams.delete("private-setup"); history.replaceState({}, "", clean.pathname + clean.hash);
          }
        } else {
          const actual = await derive(value, fromHex(config.salt));
          if (actual !== config.hash) { error.textContent = "የይለፍ ቃሉ ትክክል አይደለም።"; submit.disabled=false; pin.value=""; pin.focus(); return; }
        }
        overlay.remove();
        if (isSetup) addShortcut();
      } catch (_) {
        error.textContent = "ደህንነቱ የተጠበቀ ምስጠራ አልተገኘም። በHTTPS አድራሻ ይክፈቱ።";
        submit.disabled=false;
      }
    });
  }
  function addShortcut() {
    if (document.getElementById("zmPrivateLockShortcut")) return;
    const button=document.createElement("button");
    button.id="zmPrivateLockShortcut";
    button.type="button";
    button.textContent="🔒 መቆለፊያ";
    button.addEventListener("click",()=>{button.remove();gate("unlock",readConfig());});
    document.body.appendChild(button);
  }
  const config = readConfig();
  if (setupRequested && !(config && config.enabled)) gate("setup");
  else if (config && config.enabled) gate("unlock",config);
})();
