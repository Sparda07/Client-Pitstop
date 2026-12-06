"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/admin/icons";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import { AVATAR_PX, squareCrop } from "../avatar";
import type { Member } from "../types";
import { Avatar } from "./ProfileFields";

/** Cuts the middle square out of a photo and shrinks it to AVATAR_PX, as a JPEG. */
async function toSquareJpeg(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const { sx, sy, side } = squareCrop(img.naturalWidth, img.naturalHeight);
    const out = Math.min(AVATAR_PX, side);
    const c = document.createElement("canvas");
    c.width = c.height = out;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff"; // JPEG has no transparency
    ctx.fillRect(0, 0, out, out);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
    const blob = await new Promise<Blob | null>((done) => c.toBlob(done, "image/jpeg", 0.85));
    if (!blob) throw new Error("Could not read that photo");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Big avatar with a camera button: choose, change or remove the own profile picture. */
export function AvatarPicker({ member, toast, onSaved }: { member: Member; toast: Toast; onSaved: (m: Member) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState("");
  const name = member.fullName || member.username;

  async function run(work: () => Promise<Member>, done: string) {
    setBusy(true);
    try {
      onSaved(await work());
      toast(done);
    } catch (e) {
      toast(errorText(e), true);
    }
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return "";
    });
    setBusy(false);
  }

  async function choose(file: File | undefined) {
    if (input.current) input.current.value = ""; // the same file can be chosen again
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Please choose an image file", true);
    let blob: Blob;
    try {
      blob = await toSquareJpeg(file);
    } catch (e) {
      return toast(errorText(e), true);
    }
    setPreview(URL.createObjectURL(blob)); // shown at once, before the upload finishes
    await run(() => api<Member>("/profile/photo", { method: "PUT", body: blob, raw: true }), "Profile picture saved");
  }

  return (
    <div className="grid justify-items-center gap-1.5">
      <div className="relative">
        <Avatar name={name} src={preview || member.avatar} size="h-20 w-20 text-[1.6rem]" />
        {busy && <span aria-hidden="true" className="absolute inset-0 animate-pulse rounded-full bg-black/45" />}
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          aria-label={member.avatar ? "Change profile picture" : "Add profile picture"}
          title={member.avatar ? "Change profile picture" : "Add profile picture"}
          className="absolute -right-1 -bottom-1 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-2 border-panel bg-brand text-black shadow-[0_6px_16px_-6px_rgba(253,190,10,.8)] transition-transform hover:scale-110 disabled:cursor-wait disabled:opacity-70"
        >
          <Icon name="camera" className="h-4 w-4" />
        </button>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => choose(e.target.files?.[0])} />
      </div>
      {member.avatar && !busy ? (
        <button
          type="button"
          onClick={() => run(() => api<Member>("/profile/photo", { method: "DELETE" }), "Profile picture removed")}
          className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[.72rem] text-muted underline-offset-2 hover:text-danger hover:underline"
        >
          Remove photo
        </button>
      ) : null}
    </div>
  );
}
