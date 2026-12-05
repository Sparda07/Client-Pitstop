import { describe, expect, test } from "vitest";
import { HttpError } from "@/lib/http";
import { parseBooking, parseMessage } from "@/modules/contact/validation";

describe("parseMessage", () => {
  test("cleans a message", () => {
    expect(parseMessage({ name: " Sara ", email: "Sara@Example.com", message: " Hi ", topic: "Used bike: R15", phone: "" })).toEqual({
      name: "Sara", email: "sara@example.com", phone: "", message: "Hi", topic: "Used bike: R15",
    });
  });
  test("needs a name, a valid email and a message", () => {
    expect(() => parseMessage({ name: "", email: "a@b.com", message: "x" })).toThrow(HttpError);
    expect(() => parseMessage({ name: "A", email: "nope", message: "x" })).toThrow("Enter a valid email address");
    expect(() => parseMessage({ name: "A", email: "a@b.com", message: " " })).toThrow(HttpError);
  });
});

describe("parseBooking", () => {
  const ok = { name: "Karim", phone: "01822222222", email: "karim@example.com", bike: "R15", service: "Wash & detailing", date: "", details: "" };
  test("accepts a bookable service", () => {
    expect(parseBooking(ok)).toMatchObject({ service: "Wash & detailing", phone: "01822222222" });
  });
  test("rejects unknown services and past dates", () => {
    expect(() => parseBooking({ ...ok, service: "Rocket launch" })).toThrow("Choose a service");
    expect(() => parseBooking({ ...ok, date: "2020-01-01" })).toThrow("Choose today or a later date");
  });
  test("needs a valid mobile number", () => {
    expect(() => parseBooking({ ...ok, phone: "123" })).toThrow("Enter a valid mobile number");
  });
});

describe("parseBooking dates", () => {
  const ok = { name: "Karim", phone: "01822222222", email: "karim@example.com", bike: "R15", service: "Wash & detailing", details: "" };
  test("days the shop is closed (Tue, Wed) are refused", () => {
    expect(() => parseBooking({ ...ok, date: "2099-01-06" })).toThrow("We are closed that day"); // a Tuesday
    expect(parseBooking({ ...ok, date: "2099-01-08" }).date).toBe("2099-01-08"); // a Thursday
  });
  test("impossible dates are ignored", () => {
    expect(parseBooking({ ...ok, date: "2099-02-30" }).date).toBe("");
  });
});
