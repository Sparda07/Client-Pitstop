import { describe, expect, test } from "vitest";
import { HttpError } from "@/lib/http";
import { bikeEnquiryText, bikeEnquiryTopic } from "@/modules/bikes/text";
import { parseBikeInput } from "@/modules/bikes/validation";

const base = { title: " Yamaha R15 V3 ", price: "325000", odo: "18500.6" };

describe("parseBikeInput", () => {
  test("cleans the main fields", () => {
    const b = parseBikeInput({ ...base, brand: "Yamaha", year: "2021", status: "sold", featured: 1 });
    expect(b).toMatchObject({ title: "Yamaha R15 V3", brand: "Yamaha", year: 2021, price: 325000, odo: 18500, status: "sold", featured: true });
  });
  test("a name is required", () => {
    expect(() => parseBikeInput({ ...base, title: "  " })).toThrow(HttpError);
  });
  test("odd years become empty, unknown status becomes available", () => {
    expect(parseBikeInput({ ...base, year: "1890", status: "stolen" })).toMatchObject({ year: null, status: "available" });
    expect(parseBikeInput({ ...base, year: "" }).year).toBeNull();
  });
  test("spec lines need a label and a value; at most 30", () => {
    const specs = [{ label: " Engine ", value: " 155 cc " }, { label: "Colour", value: "" }, { label: "", value: "x" }, ...Array(40).fill({ label: "A", value: "B" })];
    const b = parseBikeInput({ ...base, specs });
    expect(b.specs[0]).toEqual({ label: "Engine", value: "155 cc" });
    expect(b.specs).toHaveLength(30);
  });
  test("only our own or https photos, at most 12", () => {
    const images = ["/img/a.jpg", "javascript:alert(1)", "https://x.test/b.png", ...Array(20).fill("/img/c.jpg")];
    const b = parseBikeInput({ ...base, images });
    expect(b.images[0]).toBe("/img/a.jpg");
    expect(b.images[1]).toBe("https://x.test/b.png");
    expect(b.images).toHaveLength(12);
  });
});

describe("bike enquiry", () => {
  const bike = { title: "Yamaha R15 V3", price: 325000, year: 2021 };
  test("topic and message mention the bike and price", () => {
    expect(bikeEnquiryTopic(bike)).toBe("Used bike: Yamaha R15 V3 (2021) – ৳3,25,000");
    expect(bikeEnquiryText(bike)).toBe("Hi, I'm interested in the used Yamaha R15 V3 (2021) listed for ৳3,25,000. Is it still available?");
    expect(bikeEnquiryTopic({ ...bike, year: null })).toBe("Used bike: Yamaha R15 V3 – ৳3,25,000");
  });
});
