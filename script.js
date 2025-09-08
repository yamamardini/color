
// Scroll to upload section when clicking "Try Now"
document.getElementById("tryBtn").addEventListener("click", () => {
  document.querySelector(".upload").scrollIntoView({ behavior: "smooth" });
});

// Image processing and color extraction
const imageInput = document.getElementById("imageInput");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const colorsContainer = document.getElementById("colors");

// دالة لتقريب الألوان (تقليل التنوع)
function quantizeColor(value, step = 16) {
  return Math.round(value / step) * step;
}

imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const img = new Image();
  img.src = URL.createObjectURL(file);

  img.onload = () => {
    // ✅ نصغر الصورة (200px في العرض) لتقليل عدد البكسلات
    const maxSize = 200;
    let scale = Math.min(maxSize / img.width, maxSize / img.height, 1);

    canvas.width = Math.floor(img.width * scale);
    canvas.height = Math.floor(img.height * scale);

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const colorCount = {};
    let totalPixels = 0;

    for (let i = 0; i < imageData.length; i += 4) {
      const r = quantizeColor(imageData[i]);
      const g = quantizeColor(imageData[i + 1]);
      const b = quantizeColor(imageData[i + 2]);
      const a = imageData[i + 3];

      if (a === 0) continue; // تجاهل الشفافية

      const rgb = `${r},${g},${b}`;
      colorCount[rgb] = (colorCount[rgb] || 0) + 1;
      totalPixels++;
    }

    // حساب النسبة
    const colorPercentages = Object.entries(colorCount).map(([rgb, count]) => {
      return {
        rgb,
        percent: ((count / totalPixels) * 100).toFixed(2)
      };
    });

    // ترتيب
    colorPercentages.sort((a, b) => b.percent - a.percent);

    colorsContainer.innerHTML = "";
    colorPercentages.forEach(({ rgb, percent }) => {
      if (percent < 1) return; // تجاهل الألوان الأقل من 1%

      const colorBox = document.createElement("div");
      colorBox.className = "color-box";
      colorBox.style.background = `rgb(${rgb})`;
      colorBox.textContent = `rgb(${rgb}) - ${percent}%`;

      // نسخ عند الضغط
      colorBox.addEventListener("click", () => {
        navigator.clipboard.writeText(`rgb(${rgb})`).then(() => {
          const tooltip = document.createElement("span");
          tooltip.textContent = "Copied!";
          tooltip.style.position = "absolute";
          tooltip.style.background = "#000";
          tooltip.style.color = "#fff";
          tooltip.style.padding = "5px 10px";
          tooltip.style.borderRadius = "5px";
          tooltip.style.fontSize = "12px";
          tooltip.style.top = "-30px";
          tooltip.style.opacity = "0";
          tooltip.style.transition = "opacity 0.3s ease";
          colorBox.style.position = "relative";
          colorBox.appendChild(tooltip);

          setTimeout(() => {
            tooltip.style.opacity = "1";
          }, 50);

          setTimeout(() => {
            tooltip.style.opacity = "0";
            setTimeout(() => tooltip.remove(), 300);
          }, 1000);
        });
      });
// hhh
      colorsContainer.appendChild(colorBox);
    });
  };
});

