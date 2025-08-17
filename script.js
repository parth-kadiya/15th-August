document.addEventListener("DOMContentLoaded", () => {
  const fileInput = document.getElementById("file-input");
  const fileText = document.querySelector(".file-text");
  const cropModal = document.getElementById("crop-modal");
  const modalImage = document.getElementById("modal-image-preview");
  const continueBtn = document.getElementById("continue-btn");
  const closeBtn = document.querySelector(".close-modal");
  const croppedPreview = document.getElementById("cropped-preview");
  const downloadBtn = document.getElementById("download-btn");
  const nameInput = document.querySelector('input[name="name"]');
  const nameErrorEl = document.querySelector(".name-error");
  const photoErrorEl = document.querySelector(".photo-error");

  let cropper = null;
  let highResPhotoDataURL = null;

  function clearNameError() {
    nameErrorEl.textContent = "";
  }
  function clearPhotoError() {
    photoErrorEl.textContent = "";
  }

  nameInput.addEventListener("input", () => {
    if (nameInput.value.trim().length > 0) clearNameError();
  });

  fileInput.addEventListener("change", (e) => {
    clearPhotoError();

    const file = e.target.files[0];
    if (!file) return;

    const name = file.name;
    fileText.textContent =
      name.length > 10 ? name.slice(0, 5) + "..." + name.slice(-4) : name;

    if (!/^image\/(jpe?g|png)$/.test(file.type)) {
      photoErrorEl.textContent = "Please upload your photo";
      fileInput.value = "";
      fileText.textContent = "No file chosen";
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      modalImage.src = evt.target.result;
      cropModal.style.display = "flex";

      if (cropper) cropper.destroy();
      cropper = new Cropper(modalImage, {
        aspectRatio: 1,
        viewMode: 1,
        autoCropArea: 1,
        zoomable: true,
        background: false,
        movable: true,
      });
    };
    reader.readAsDataURL(file);
  });

  closeBtn.addEventListener("click", () => {
    cropModal.style.display = "none";
    if (cropper) {
      cropper.destroy();
      cropper = null;
    }
    fileInput.value = "";
    fileText.textContent = "No file chosen";
    const pctx = croppedPreview.getContext("2d");
    pctx.clearRect(0, 0, croppedPreview.width, croppedPreview.height);
    croppedPreview.style.display = "none";
    highResPhotoDataURL = null;

    clearPhotoError();
  });

  continueBtn.addEventListener("click", () => {
    if (!cropper) {
      photoErrorEl.textContent = "Please upload your photo";
      return;
    }

    const highResCanvas = cropper.getCroppedCanvas({ width: 600, height: 600 });
    highResPhotoDataURL = highResCanvas.toDataURL("image/png");

    const square = cropper.getCroppedCanvas({ width: 300, height: 300 });
    const circle = document.createElement("canvas");
    circle.width = circle.height = 300;
    const ctx = circle.getContext("2d");
    ctx.beginPath();
    ctx.arc(150, 150, 150, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(square, 0, 0);

    const pctx = croppedPreview.getContext("2d");
    pctx.clearRect(0, 0, 150, 150);
    pctx.drawImage(circle, 0, 0, 150, 150);
    croppedPreview.style.display = "block";

    cropper.destroy();
    cropper = null;
    cropModal.style.display = "none";

    clearPhotoError();
  });

  downloadBtn.addEventListener("click", () => {
    clearNameError();
    clearPhotoError();

    const nameValue = nameInput.value.trim();
    let hasError = false;

    if (!nameValue) {
      nameErrorEl.textContent = "Please Enter your name";
      hasError = true;
    }

    if (!highResPhotoDataURL) {
      photoErrorEl.textContent = "Please upload your photo";
      hasError = true;
    }

    if (hasError) {
      return;
    }

    drawOnCertificate(highResPhotoDataURL, nameValue);
  });

  function drawOnCertificate(croppedDataURL, rawName) {
    const certCanvas = document.getElementById("certificateCanvas");
    const certCtx = certCanvas.getContext("2d");
    const bg = new Image();
    bg.src = "certificate_bg.png";
    bg.onload = () => {
      certCtx.clearRect(0, 0, certCanvas.width, certCanvas.height);
      certCtx.drawImage(bg, 0, 0, certCanvas.width, certCanvas.height);

      const placement = { x: 620, y: 425, radius: 300 };
      certCtx.save();
      certCtx.beginPath();
      certCtx.arc(placement.x, placement.y, placement.radius, 0, Math.PI * 2);
      certCtx.closePath();
      certCtx.clip();

      const img = new Image();
      img.src = croppedDataURL;
      img.onload = () => {
        certCtx.drawImage(
          img,
          placement.x - placement.radius,
          placement.y - placement.radius,
          placement.radius * 2,
          placement.radius * 2
        );
        certCtx.restore();

        const userName = rawName.toUpperCase();

        certCtx.font = "bold 70px 'Montserrat', sans-serif";
        certCtx.fillStyle = "#274245";
        certCtx.textAlign = "center";

        const nameX = 620;
        const nameY = 870;
        certCtx.fillText(userName, nameX, nameY);

        const link = document.createElement("a");
        link.download = "My_Certificate.png";
        link.href = certCanvas.toDataURL("image/png");
        link.click();
      };
    };
  }
});
