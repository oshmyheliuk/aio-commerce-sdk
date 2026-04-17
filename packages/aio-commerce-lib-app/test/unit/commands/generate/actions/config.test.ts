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

import { describe, expect, test } from "vitest";

import {
  buildAdminUiSdkExtConfig,
  buildAppManagementExtConfig,
} from "#commands/generate/actions/config";
import { configWithAdminUiSdk, minimalValidConfig } from "#test/fixtures/config";

describe("generate actions config", () => {
  test("adds the installation action for adminUiSdk-only apps", () => {
    const extConfig = buildAppManagementExtConfig(configWithAdminUiSdk);

    expect(extConfig.operations?.workerProcess).toContainEqual({
      type: "action",
      impl: "app-management/installation",
    });
    expect(
      extConfig.runtimeManifest?.packages?.["app-management"]?.actions
        ?.installation,
    ).toMatchObject({
      function: ".generated/actions/app-management/installation.js",
      web: "yes",
      runtime: "nodejs:22",
    });
  });

  test("does not add the installation action when no requiring feature is enabled", () => {
    const extConfig = buildAppManagementExtConfig(minimalValidConfig);

    expect(extConfig.operations?.workerProcess).toEqual([
      {
        type: "action",
        impl: "app-management/app-config",
      },
    ]);
    expect(
      extConfig.runtimeManifest?.packages?.["app-management"]?.actions
        ?.installation,
    ).toBeUndefined();
  });

  test("builds the backend-ui registration ext config", () => {
    const extConfig = buildAdminUiSdkExtConfig();

    expect(extConfig).toMatchObject({
      hooks: {
        "pre-app-build":
          "EXTENSION=backend-ui/1 $packageExec aio-commerce-lib-app hooks pre-app-build",
      },
      operations: {
        workerProcess: [
          {
            type: "action",
            impl: "admin-ui-sdk/registration",
          },
        ],
      },
      runtimeManifest: {
        packages: {
          "admin-ui-sdk": {
            actions: {
              registration: {
                function: ".generated/actions/admin-ui-sdk/registration.js",
                web: "yes",
                runtime: "nodejs:22",
                annotations: {
                  "require-adobe-auth": true,
                  final: true,
                },
              },
            },
          },
        },
      },
    });
  });
});
