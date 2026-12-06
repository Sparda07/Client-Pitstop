import { describe, expect, test } from "vitest";
import { avatarKey, isJpeg, squareCrop } from "@/modules/staff/avatar";

describe("profile picture", () => {
  test("only real JPEG bytes are accepted", () => {
    expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2]).buffer)).toBe(true);
    expect(isJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer)).toBe(false); // PNG
    expect(isJpeg(new TextEncoder().encode("<svg onload=alert(1)>").buffer)).toBe(false);
    expect(isJpeg(new ArrayBuffer(0))).toBe(false);
  });

  test("square crop from the middle of the photo", () => {
    expect(squareCrop(1200, 800)).toEqual({ sx: 200, sy: 0, side: 800 });
    expect(squareCrop(600, 900)).toEqual({ sx: 0, sy: 150, side: 600 });
    expect(squareCrop(500, 500)).toEqual({ sx: 0, sy: 0, side: 500 });
  });

  test("R2 key of a stored picture, nothing for anything else", () => {
    expect(avatarKey("/img/avatar-1-abc.jpg")).toBe("avatar-1-abc.jpg");
    expect(avatarKey("/img/0b8e.jpg")).toBeNull(); // a product photo is never deleted from here
    expect(avatarKey("")).toBeNull();
    expect(avatarKey("/img/../secret")).toBeNull();
  });
});
