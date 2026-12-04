import { describe, expect, test } from "vitest";
import { parseSettingsInput, settingsFromRows } from "@/modules/settings/validation";

describe("settings", () => {
  test("defaults when nothing is saved", () => {
    expect(settingsFromRows([])).toEqual({ deliveryDhaka: 60, deliveryOutside: 120, cod: true, bkash: "", nagad: "" });
  });
  test("reads saved rows", () => {
    expect(settingsFromRows([{ key: "deliveryDhaka", value: "70" }, { key: "cod", value: "0" }, { key: "bkash", value: "017" }])).toMatchObject({ deliveryDhaka: 70, cod: false, bkash: "017" });
  });
  test("cleans input", () => {
    expect(parseSettingsInput({ deliveryDhaka: "65.4", deliveryOutside: -1, bkash: "+880 17-11", nagad: null, cod: 1 })).toEqual({
      deliveryDhaka: 65, deliveryOutside: 0, bkash: "8801711", nagad: "", cod: true,
    });
  });
});
