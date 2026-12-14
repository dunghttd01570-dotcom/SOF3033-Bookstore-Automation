(function () {
  "use strict";

  // Auto-fill checkout fields when selecting a saved address
  const addressSelect = document.getElementById("saved-address-select");
  if (addressSelect) {
    addressSelect.addEventListener("change", function () {
      const opt = addressSelect.options[addressSelect.selectedIndex];
      if (!opt || !opt.value) return;
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el && val !== undefined) el.value = val;
      };
      setVal("ship_name", opt.dataset.name || "");
      setVal("ship_phone", opt.dataset.phone || "");
      setVal("ship_address", opt.dataset.street || "");
      setVal("ship_ward", opt.dataset.ward || "");
      setVal("ship_province", opt.dataset.province || "");
    });
  }

  // Live voucher preview on checkout page
  const applyVoucherBtn = document.getElementById("btn-apply-voucher");
  if (applyVoucherBtn) {
    applyVoucherBtn.addEventListener("click", async function () {
      const codeInput = document.getElementById("voucher_code");
      const msgEl = document.getElementById("voucher-message");
      const discountEl = document.getElementById("summary-discount");
      const finalEl = document.getElementById("summary-final");
      const csrfToken = document.querySelector('input[name="csrf_token"]')?.value || "";

      const formData = new FormData();
      formData.append("code", (codeInput?.value || "").trim());
      formData.append("csrf_token", csrfToken);

      try {
        const res = await fetch("/api/voucher-preview", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        const formatVnd = (n) => Math.round(Number(n || 0)).toLocaleString("vi-VN").replace(/,/g, ".") + "₫";
        if (!res.ok || !data.ok) {
          if (msgEl) {
            msgEl.className = "small mt-1 text-danger fw-semibold";
            msgEl.textContent = data.message || "Mã giảm giá không hợp lệ.";
          }
          return;
        }
        if (msgEl) {
          msgEl.className = "small mt-1 text-success fw-semibold";
          msgEl.textContent = data.message;
        }
        if (discountEl) discountEl.textContent = "-" + formatVnd(data.discount);
        if (finalEl) finalEl.textContent = formatVnd(data.final_amount);
      } catch (err) {
        if (msgEl) {
          msgEl.className = "small mt-1 text-danger";
          msgEl.textContent = "Không thể kiểm tra mã giảm giá lúc này.";
        }
      }
    });
  }

  // Render EAN-13 SVG barcodes for any .isbn-barcode-target element
  const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
  const G = ["0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"];
  const R = ["1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"];
  const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];

  document.querySelectorAll(".isbn-barcode-target").forEach(function (el) {
    const raw = (el.dataset.isbn || "").replace(/\D/g, "");
    if (raw.length !== 13) return;
    const parity = PARITY[Number(raw[0])];
    let bits = "101";
    for (let i = 1; i <= 6; i++) {
      const d = Number(raw[i]);
      bits += parity[i - 1] === "L" ? L[d] : G[d];
    }
    bits += "01010";
    for (let i = 7; i <= 12; i++) bits += R[Number(raw[i])];
    bits += "101";

    const mw = 1.7;
    const offset = 16;
    const width = Math.ceil(offset + bits.length * mw + 10);
    let rects = "";
    for (let i = 0; i < bits.length; i++) {
      if (bits[i] !== "1") continue;
      const guard = i < 3 || (i >= 45 && i < 50) || i >= 92;
      rects += `<rect x="${(offset + i * mw).toFixed(2)}" y="4" width="${mw}" height="${guard ? 50 : 42}" fill="#0f172a"/>`;
    }
    el.innerHTML = `
      <svg viewBox="0 0 ${width} 64" width="190" role="img" aria-label="ISBN ${raw}">
        <rect x="0" y="0" width="${width}" height="64" fill="#fff"/>
        ${rects}
        <text x="5" y="59" font-family="monospace" font-size="10.5" font-weight="700" fill="#0f172a">${raw[0]}</text>
        <text x="${offset + 6}" y="59" font-family="monospace" font-size="10.5" font-weight="700" letter-spacing="2" fill="#0f172a">${raw.slice(1, 7)}</text>
        <text x="${offset + 50 * mw + 4}" y="59" font-family="monospace" font-size="10.5" font-weight="700" letter-spacing="2" fill="#0f172a">${raw.slice(7)}</text>
      </svg>
    `;
  });
})();
