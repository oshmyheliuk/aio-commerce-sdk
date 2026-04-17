/*
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import { beforeEach, describe, expect, test, vi } from "vitest";
import { parseDocument } from "yaml";

import {
  CUSTOM_IMPORTS_PLACEHOLDER,
  CUSTOM_SCRIPTS_LOADER_PLACEHOLDER,
  CUSTOM_SCRIPTS_MAP_PLACEHOLDER,
} from "#commands/generate/actions/config";
import {
  applyCustomScripts,
  generateCustomScriptsTemplate,
  run,
} from "#commands/generate/actions/main";
import { templates } from "#test/fixtures/commands";
import {
  configWithAdminUiSdk,
  configWithCustomInstallationSteps,
  minimalValidConfig,
} from "#test/fixtures/config";

import type { CommerceAppConfigOutputModel } from "#config/schema/app";

const LEADING_RELATIVE_PATH_REGEX = /^\.?\//;

const mockedModules = vi.hoisted(() => ({
  getProjectRootDirectory: vi.fn(),
  makeOutputDirFor: vi.fn(),
  readFile: vi.fn(),
  readYamlFile: vi.fn(),
  writeFile: vi.fn(),
}));

vi.mock("node:fs/promises", async () => {
  const actual = await vi.importActual<typeof import("node:fs/promises")>(
    "node:fs/promises",
  );

  return {
    ...actual,
    readFile: mockedModules.readFile,
    writeFile: mockedModules.writeFile,
  };
});

vi.mock("@aio-commerce-sdk/scripting-utils/project", async () => {
  const actual = await vi.importActual<
    typeof import("@aio-commerce-sdk/scripting-utils/project")
  >("@aio-commerce-sdk/scripting-utils/project");

  return {
    ...actual,
    getProjectRootDirectory: mockedModules.getProjectRootDirectory,
    makeOutputDirFor: mockedModules.makeOutputDirFor,
  };
});

vi.mock("@aio-commerce-sdk/scripting-utils/yaml/index", async () => {
  const actual = await vi.importActual<
    typeof import("@aio-commerce-sdk/scripting-utils/yaml/index")
  >("@aio-commerce-sdk/scripting-utils/yaml/index");

  return {
    ...actual,
    readYamlFile: mockedModules.readYamlFile,
  };
});

beforeEach(() => {
  vi.clearAllMocks();

  mockedModules.getProjectRootDirectory.mockResolvedValue("/fake/project/root");
  mockedModules.makeOutputDirFor.mockImplementation(async (fileOrFolder) => {
    const normalized = String(fileOrFolder).replace(
      LEADING_RELATIVE_PATH_REGEX,
      "",
    );
    return `/fake/project/root/${normalized}`;
  });
  mockedModules.readYamlFile.mockResolvedValue(parseDocument("{}"));
  mockedModules.writeFile.mockResolvedValue(undefined);
  mockedModules.readFile.mockImplementation(async (path) => {
    const filePath = String(path);

    if (filePath.endsWith("app-config.js.template")) {
      return "// app-config template";
    }

    if (filePath.endsWith("installation.js.template")) {
      return templates.installation;
    }

    if (filePath.endsWith("custom-scripts.js.template")) {
      return templates.customScripts;
    }

    return `// template for ${filePath}`;
  });
});

describe("applyCustomScripts", () => {
  describe("when no custom installation steps are configured", () => {
    test("should not replace args or import customScriptsLoader", async () => {
      const scriptsTemplate = await generateCustomScriptsTemplate(
        templates.customScripts,
        minimalValidConfig,
      );

      const result = applyCustomScripts(
        templates.installation,
        scriptsTemplate,
      );

      expect(result).toContain("const args = { appConfig };");
      expect(result).toContain("// No custom installation scripts configured");
      expect(result).not.toContain("function customScriptsLoader");
      expect(result).not.toContain(CUSTOM_SCRIPTS_LOADER_PLACEHOLDER);
    });
  });

  describe("when custom installation steps are configured", () => {
    test("should replace args with customScriptsLoader and import the loader", async () => {
      const scriptsTemplate = await generateCustomScriptsTemplate(
        templates.customScripts,
        configWithCustomInstallationSteps,
      );

      const result = applyCustomScripts(
        templates.installation,
        scriptsTemplate,
      );

      expect(result).toContain("function customScriptsLoader");
      expect(result).toContain(
        "const args = { appConfig, customScriptsLoader };",
      );

      expect(result).not.toContain(CUSTOM_SCRIPTS_LOADER_PLACEHOLDER);
    });
  });

  describe("edge cases", () => {
    test("should handle empty installation object", async () => {
      const appManifest: Partial<CommerceAppConfigOutputModel> = {
        installation: {},
      };

      const scriptsTemplate = await generateCustomScriptsTemplate(
        templates.customScripts,
        appManifest as CommerceAppConfigOutputModel,
      );

      const result = applyCustomScripts(
        templates.installation,
        scriptsTemplate,
      );

      expect(result).toContain("const args = { appConfig };");
      expect(result).toContain("// No custom installation scripts configured");
      expect(result).not.toContain("function customScriptsLoader");
    });
  });
});

describe("generateCustomScriptsTemplate", () => {
  describe("when no custom installation steps are configured", () => {
    test("should return null", async () => {
      const result = await generateCustomScriptsTemplate(
        templates.customScripts,
        minimalValidConfig,
      );

      expect(result).toBeNull();
    });
  });

  describe("when custom installation steps are configured", () => {
    test("should generate import statements for each script and script map", async () => {
      const result = await generateCustomScriptsTemplate(
        templates.customScripts,
        configWithCustomInstallationSteps,
      );

      const expectedImports = [
        // The path re-calculation logic places the scripts 5 levels up from the generated file location
        'import * as customScript0 from "../../../../../demo-success.js";',
        'import * as customScript1 from "../../../../../demo-error.js";',
      ];

      const expectedScriptMapEntries = [
        '"./demo-success.js": customScript0,',
        '"./demo-error.js": customScript1,',
      ];

      expect(result).not.toContain(CUSTOM_IMPORTS_PLACEHOLDER);
      expect(result).not.toContain(CUSTOM_SCRIPTS_MAP_PLACEHOLDER);

      for (const entry of expectedScriptMapEntries) {
        expect(result).toContain(entry);
      }

      for (const importStatement of expectedImports) {
        expect(result).toContain(importStatement);
      }
    });
  });

  describe("edge cases", () => {
    test("should handle empty installation object", async () => {
      const appManifest: Partial<CommerceAppConfigOutputModel> = {
        installation: {},
      };

      const result = await generateCustomScriptsTemplate(
        templates.customScripts,
        appManifest as CommerceAppConfigOutputModel,
      );

      expect(result).toBeNull();
    });
  });
});

describe("run", () => {
  test("generates backend-ui registration output when adminUiSdk is configured", async () => {
    await run(configWithAdminUiSdk);

    expect(
      mockedModules.writeFile.mock.calls.some(([target]) =>
        String(target).endsWith(
          "src/commerce-backend-ui-1/ext.config.yaml",
        ),
      ),
    ).toBe(true);

    const registrationWrite = mockedModules.writeFile.mock.calls.find(
      ([target]) =>
        String(target).endsWith(
          "src/commerce-backend-ui-1/.generated/actions/admin-ui-sdk/registration.js",
        ),
    );

    expect(registrationWrite).toBeDefined();
    expect(registrationWrite?.[1]).toContain(
      'import { registrationRuntimeAction } from "@adobe/aio-commerce-lib-app/actions/registration";',
    );
    expect(registrationWrite?.[1]).toContain('"menuItems"');
    expect(registrationWrite?.[1]).toContain('"bannerNotification"');
    expect(registrationWrite?.[1]).toContain(
      '"applyFeeOnLastCreditMemo": true',
    );
  });

  test("skips backend-ui registration generation when adminUiSdk is absent", async () => {
    await run(minimalValidConfig);

    expect(
      mockedModules.writeFile.mock.calls.some(([target]) =>
        String(target).endsWith("src/commerce-extensibility-1/ext.config.yaml"),
      ),
    ).toBe(true);
    expect(
      mockedModules.writeFile.mock.calls.some(([target]) =>
        String(target).includes("/admin-ui-sdk/registration.js"),
      ),
    ).toBe(false);
  });
});
