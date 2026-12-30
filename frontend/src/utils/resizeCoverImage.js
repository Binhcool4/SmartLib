const TARGET_WIDTH = 600;
const TARGET_HEIGHT = 800;
const TARGET_RATIO = TARGET_WIDTH / TARGET_HEIGHT; // 3:4

/**
 * Center-crops and resizes an uploaded image file to 600x800px (3:4 portrait)
 * using HTML5 Canvas so book covers stay uniform without stretching or distortion.
 */
export function resizeCoverImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const srcW = img.naturalWidth || img.width;
      const srcH = img.naturalHeight || img.height;
      const srcRatio = srcW / srcH;

      let sx = 0;
      let sy = 0;
      let sw = srcW;
      let sh = srcH;

      if (srcRatio > TARGET_RATIO) {
        // Image is wider than 3:4 -> crop left & right evenly
        sw = srcH * TARGET_RATIO;
        sx = (srcW - sw) / 2;
      } else if (srcRatio < TARGET_RATIO) {
        // Image is taller than 3:4 -> crop top & bottom evenly
        sh = srcW / TARGET_RATIO;
        sy = (srcH - sh) / 2;
      }

      const canvas = document.createElement('canvas');
      canvas.width = TARGET_WIDTH;
      canvas.height = TARGET_HEIGHT;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, TARGET_WIDTH, TARGET_HEIGHT);

      const outputType = file.type === 'image/png' ? 'image/jpeg' : file.type || 'image/jpeg';
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Không thể xử lý ảnh bìa.'));
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '') || 'cover';
          const ext = outputType === 'image/webp' ? 'webp' : 'jpg';
          resolve(new File([blob], `${baseName}-600x800.${ext}`, { type: outputType }));
        },
        outputType,
        0.88
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Tệp ảnh không hợp lệ hoặc bị lỗi.'));
    };

    img.src = objectUrl;
  });
}
