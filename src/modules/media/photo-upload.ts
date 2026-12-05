// Photos are shrunk to max 800px JPEG in the browser before upload.
import { api, errorText, type Toast } from "@/modules/admin/api-client";

function shrink(file: File, done: (blob: Blob | null) => void) {
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, 800 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = img.width * s;
    c.height = img.height * s;
    const ctx = c.getContext("2d")!;
    // JPEG has no transparency: paint white first so transparent logos don't turn black.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(done, "image/jpeg", 0.8);
  };
  img.src = URL.createObjectURL(file);
}

/** Shrinks and uploads a photo, then calls `done` with its URL. */
export function uploadPhoto(file: File | undefined, toast: Toast, done: (url: string) => void) {
  if (!file || !file.type.startsWith("image/")) return toast("Please choose an image file", true);
  shrink(file, async (blob) => {
    try {
      done((await api<{ url: string }>("/upload", { method: "POST", body: blob, raw: true })).url);
    } catch (e) {
      toast(errorText(e), true);
    }
  });
}
