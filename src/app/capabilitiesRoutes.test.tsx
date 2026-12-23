import { describe, expect, it } from "vitest";
import { CAPABILITIES } from "../features/capabilities/registry";
import {
  pageLoader,
  resolveCapabilityPageModulePath,
} from "./capabilitiesRoutes";

const capabilityPageModules = import.meta.glob("../features/capabilities/**/*Page.tsx");

describe("capability detail route module loading", () => {
  it.each(CAPABILITIES)(
    "resolves $slug to its declared page module",
    (capability) => {
      const modulePath = resolveCapabilityPageModulePath(capability.slug);
      const declaredRelativePath = capability.files.page.replace(
        /^src\/features\/capabilities\//,
        "../features/capabilities/",
      );

      expect(modulePath).toBe(declaredRelativePath);
      expect(capabilityPageModules[modulePath]).toBeTypeOf("function");
      expect(pageLoader(capability.slug)).toBeTypeOf("function");
    },
  );

  it("rejects an unknown capability slug with a useful error", () => {
    expect(() => pageLoader("not-a-registered-capability")).toThrow(
      "Unknown capability slug",
    );
  });
});
