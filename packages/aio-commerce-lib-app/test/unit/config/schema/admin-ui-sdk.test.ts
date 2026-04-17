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
import * as v from "valibot";

import {
  AdminUiSdkRegistrationSchema,
  AdminUiSdkSchema,
  hasAdminUiSdk,
} from "#config/schema/admin-ui-sdk";
import { configWithAdminUiSdk, minimalValidConfig } from "#test/fixtures/config";

import type { CommerceAppConfigOutputModel } from "#config/schema/app";

function getIssuePaths(issues: unknown) {
  if (!Array.isArray(issues)) {
    return [];
  }

  return issues.map((issue) => {
    if (typeof issue !== "object" || issue === null || !("path" in issue)) {
      return undefined;
    }

    const path = (issue as { path?: Array<{ key: unknown }> }).path;
    return path?.map((item) => String(item.key)).join(".");
  });
}

describe("admin-ui-sdk schema helpers", () => {
  test("accepts a comprehensive Admin UI SDK registration", () => {
    const result = v.safeParse(AdminUiSdkSchema, configWithAdminUiSdk.adminUiSdk);

    expect(result.success).toBe(true);
  });

  test("accepts empty arrays for optional extension point collections", () => {
    const result = v.safeParse(AdminUiSdkSchema, {
      registration: {
        menuItems: [],
        order: {
          massActions: [],
          viewButtons: [],
          customFees: [],
        },
        product: {
          massActions: [],
        },
        customer: {
          massActions: [],
        },
        bannerNotification: {
          massActions: {
            order: [],
            product: [],
            customer: [],
          },
          orderViewButtons: [],
        },
      },
    });

    expect(result.success).toBe(true);
  });

  test("rejects registrations missing required grid column fields", () => {
    const result = v.safeParse(AdminUiSdkRegistrationSchema, {
      order: {
        gridColumns: {
          data: { meshId: "orders-mesh" },
          properties: [
            {
              label: "Missing column ID",
              type: "string",
              align: "left",
            },
          ],
        },
      },
    });

    expect(result.success).toBe(false);
    expect(getIssuePaths(result.issues)).toContain(
      "order.gridColumns.properties.0.columnId",
    );
  });

  test("rejects invalid picklist values", () => {
    const result = v.safeParse(AdminUiSdkRegistrationSchema, {
      order: {
        viewButtons: [
          {
            buttonId: "button-1",
            label: "Run",
            path: "#/run",
            level: 2,
          },
        ],
      },
    });

    expect(result.success).toBe(false);
    expect(getIssuePaths(result.issues)).toContain("order.viewButtons.0.level");
  });

  test("hasAdminUiSdk only returns true when registration is configured", () => {
    expect(hasAdminUiSdk(configWithAdminUiSdk)).toBe(true);
    expect(hasAdminUiSdk(minimalValidConfig)).toBe(false);

    const invalidConfig: CommerceAppConfigOutputModel = {
      ...minimalValidConfig,
      // @ts-expect-error Invalid value for testing the type guard.
      adminUiSdk: {},
    };

    expect(hasAdminUiSdk(invalidConfig)).toBe(false);
  });
});
