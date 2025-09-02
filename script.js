// Scroll to upload section when clicking "Try Now"
document.getElementById("tryBtn").addEventListener("click", () => {
  document.querySelector(".upload").scrollIntoView({ behavior: "smooth" });
});

// Image processing and color extraction
const imageInput = document.getElementById("imageInput");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const colorsContainer = document.getElementById("colors");

imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const img = new Image();
  img.src = URL.createObjectURL(file);

  img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const colorCount = {};
    
    for (let i = 0; i < imageData.length; i += 4) {
      const r = imageData[i];
      const g = imageData[i + 1];
      const b = imageData[i + 2];
      const rgb = `${r},${g},${b}`;
      colorCount[rgb] = (colorCount[rgb] || 0) + 1;
    }

    // Sort colors by frequency
    const sortedColors = Object.entries(colorCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(c => c[0]);

    colorsContainer.innerHTML = "";
    sortedColors.forEach(rgb => {
      const colorBox = document.createElement("div");
      colorBox.className = "color-box";
      colorBox.style.background = `rgb(${rgb})`;
      colorBox.textContent = `rgb(${rgb})`;

      // Add click event for copy
      colorBox.addEventListener("click", () => {
        navigator.clipboard.writeText(`rgb(${rgb})`).then(() => {
          // Show small feedback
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

      colorsContainer.appendChild(colorBox);
    });
  };
});
