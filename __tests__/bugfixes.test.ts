import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  validateCode,
  completeStep,
  isStepCompleted,
  isTheTourCompleted,
} from "@/lib/client-functions";
import { getCheckPoint } from "@/lib/progressSaving";
import { hyperjumpValidate } from "@/lib/validators";
import { CodeFile } from "@/lib/types";

describe("validateCode error trace (errors[0])", () => {
  it("populates instanceLocation from the deepest failing leaf error", async () => {
    const codeFile: CodeFile = {
      code: {},
      solution: {},
      testCases: [
        {
          input: {
            name: { firstName: "John", lastName: "Doe", middleName: null },
            age: 23,
          },
          expected: false,
        },
      ],
    };

    const userSchema = JSON.stringify({
      type: "object",
      properties: {
        name: {
          type: "object",
          properties: {
            firstName: { type: "string" },
            lastName: { type: "string" },
            middleName: { type: "string" },
          },
        },
        age: { type: "integer" },
      },
    });

    // Flip expected to true so the test case fails and records errors
    codeFile.testCases[0].expected = true;
    const dispatchOutput = vi.fn();

    await validateCode(userSchema, codeFile, dispatchOutput, 1, 0);

    expect(dispatchOutput).toHaveBeenCalledTimes(1);
    const action = dispatchOutput.mock.calls[0][0];
    expect(action.type).toBe("invalid");
    expect(action.payload.testCaseResults[0].errors).toBe("#/name/middleName");
  });
});

describe("hyperjumpValidate primitive/boolean schemas", () => {
  it("accepts boolean schema true without throwing TypeError", async () => {
    const result = await hyperjumpValidate({ a: 1 }, true);
    expect(result.valid).toBe(true);
  });

  it("accepts boolean schema false without throwing TypeError", async () => {
    const result = await hyperjumpValidate({ a: 1 }, false);
    expect(result.valid).toBe(false);
  });
});

describe("corrupted localStorage handling", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("does not crash when progress contains malformed JSON", () => {
    localStorage.setItem("progress", "{bad-json");
    expect(isStepCompleted(0, 0)).toBe(false);
    expect(isTheTourCompleted()).toBe(false);
    expect(() => completeStep(0, 0)).not.toThrow();
    expect(isStepCompleted(0, 0)).toBe(true);
  });

  it("returns null when checkPoint contains malformed JSON", () => {
    localStorage.setItem("checkPoint", "{bad-json");
    expect(getCheckPoint()).toBeNull();
  });
});
