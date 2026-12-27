import { describe, expect, it } from "vitest";
import { assertPublishable } from "../src/build/publication";

const entries = { known: { confirmed: true }, pending: { confirmed: false } };

describe("assertPublishable", () => {
  it("fails a production build and names what is unconfirmed", () => {
    expect(() => assertPublishable("production", entries)).toThrow(/published: pending\./);
  });

  it("lets a preview render everything", () => {
    expect(() => assertPublishable("preview", entries)).not.toThrow();
  });

  it("passes when everything is confirmed", () => {
    expect(() => assertPublishable("production", { known: entries.known })).not.toThrow();
  });
});
