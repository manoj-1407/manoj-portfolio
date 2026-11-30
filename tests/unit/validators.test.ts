import { describe, expect, it } from "vitest";
import { contactSchema, fieldErrors } from "@/lib/validators/contact";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  projectType: "backend",
  budgetRange: "1k-5k",
  message: "We need a service that ingests events and exposes a REST API.",
  website: "",
};

describe("contactSchema", () => {
  it("accepts a complete, well-formed submission", () => {
    const result = contactSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("accepts a missing budget range", () => {
    const { budgetRange, ...rest } = valid;
    void budgetRange;
    expect(contactSchema.safeParse(rest).success).toBe(true);
  });

  it("rejects an empty name", () => {
    const result = contactSchema.safeParse({ ...valid, name: "   " });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error)).toHaveProperty("name");
  });

  it("rejects a malformed email", () => {
    const result = contactSchema.safeParse({ ...valid, email: "ada@" });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error)).toHaveProperty("email");
  });

  it("rejects an email address longer than the storage and delivery limit", () => {
    const result = contactSchema.safeParse({
      ...valid,
      email: `${"a".repeat(243)}@example.com`,
    });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error)).toHaveProperty("email");
  });

  it("rejects a message under ten characters", () => {
    const result = contactSchema.safeParse({ ...valid, message: "help" });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error)).toHaveProperty("message");
  });

  it("rejects a submission that fills the honeypot", () => {
    const result = contactSchema.safeParse({ ...valid, website: "http://spam.example" });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error)).toHaveProperty("website");
  });

  it("rejects an unknown project type", () => {
    const result = contactSchema.safeParse({ ...valid, projectType: "mining" });
    expect(result.success).toBe(false);
  });
});

describe("fieldErrors", () => {
  it("flattens Zod issues into a field → message map, one message per field", () => {
    const result = contactSchema.safeParse({ ...valid, name: "", email: "nope" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = fieldErrors(result.error);
      expect(Object.keys(errors).sort()).toEqual(["email", "name"]);
      expect(typeof errors.name).toBe("string");
    }
  });
});
