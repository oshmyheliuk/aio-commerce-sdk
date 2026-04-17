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

import {
  booleanValueSchema,
  nonEmptyStringValueSchema,
  numberValueSchema,
  positiveNumberValueSchema,
  stringValueSchema,
} from "@aio-commerce-sdk/common-utils/valibot";
import * as v from "valibot";

import type { AdminUiSdkConfig } from "#management/installation/admin-ui-sdk/utils";
import type { CommerceAppConfigOutputModel } from "./app";

const COLUMN_TYPES = [
  "boolean",
  "date",
  "float",
  "integer",
  "string",
] as const;
const COLUMN_ALIGNS = ["left", "right", "center"] as const;
const VIEW_BUTTON_LEVELS = [-1, 0, 1] as const;

const ColumnTypeSchema = v.picklist(COLUMN_TYPES);
const ColumnAlignSchema = v.picklist(COLUMN_ALIGNS);
const ViewButtonLevelSchema = v.picklist(VIEW_BUTTON_LEVELS);

const MassActionConfirmSchema = v.object({
  title: v.optional(nonEmptyStringValueSchema("mass action confirm title")),
  message: v.optional(
    nonEmptyStringValueSchema("mass action confirm message"),
  ),
});

const ViewButtonConfirmSchema = v.object({
  message: v.optional(
    nonEmptyStringValueSchema("view button confirm message"),
  ),
});

const MenuItemSchema = v.object({
  id: nonEmptyStringValueSchema("menu item ID"),
  title: v.optional(stringValueSchema("menu item title")),
  parent: v.optional(nonEmptyStringValueSchema("menu item parent")),
  sortOrder: v.optional(numberValueSchema("menu item sort order")),
  sandbox: v.optional(nonEmptyStringValueSchema("menu item sandbox")),
  isSection: v.optional(booleanValueSchema("menu item isSection")),
});

const GridColumnPropertySchema = v.object({
  label: nonEmptyStringValueSchema("grid column label"),
  columnId: nonEmptyStringValueSchema("grid column ID"),
  type: ColumnTypeSchema,
  align: ColumnAlignSchema,
});

const GridColumnsSchema = v.object({
  data: v.object({
    meshId: nonEmptyStringValueSchema("grid columns mesh ID"),
  }),
  properties: v.array(GridColumnPropertySchema),
});

const MassActionSchema = v.object({
  actionId: nonEmptyStringValueSchema("mass action ID"),
  label: nonEmptyStringValueSchema("mass action label"),
  title: v.optional(nonEmptyStringValueSchema("mass action title")),
  confirm: v.optional(MassActionConfirmSchema),
  path: nonEmptyStringValueSchema("mass action path"),
  selectionLimit: v.optional(
    positiveNumberValueSchema("mass action selection limit"),
  ),
  displayIframe: v.optional(booleanValueSchema("mass action displayIframe")),
  timeout: v.optional(positiveNumberValueSchema("mass action timeout")),
  sandbox: v.optional(nonEmptyStringValueSchema("mass action sandbox")),
});

const OrderViewButtonSchema = v.object({
  buttonId: nonEmptyStringValueSchema("order view button ID"),
  label: nonEmptyStringValueSchema("order view button label"),
  confirm: v.optional(ViewButtonConfirmSchema),
  path: nonEmptyStringValueSchema("order view button path"),
  level: v.optional(ViewButtonLevelSchema),
  sortOrder: v.optional(numberValueSchema("order view button sort order")),
  displayIframe: v.optional(
    booleanValueSchema("order view button displayIframe"),
  ),
  timeout: v.optional(positiveNumberValueSchema("order view button timeout")),
  sandbox: v.optional(nonEmptyStringValueSchema("order view button sandbox")),
});

const CustomFeeSchema = v.object({
  id: nonEmptyStringValueSchema("custom fee ID"),
  label: nonEmptyStringValueSchema("custom fee label"),
  value: numberValueSchema("custom fee value"),
  orderMinimumAmount: v.optional(numberValueSchema("custom fee minimum amount")),
  applyFeeOnLastInvoice: v.optional(
    booleanValueSchema("custom fee applyFeeOnLastInvoice"),
  ),
  applyFeeOnLastCreditMemo: v.optional(
    booleanValueSchema("custom fee applyFeeOnLastCreditMemo"),
  ),
});

const OrderExtensionPointsSchema = v.object({
  massActions: v.optional(v.array(MassActionSchema)),
  gridColumns: v.optional(GridColumnsSchema),
  viewButtons: v.optional(v.array(OrderViewButtonSchema)),
  customFees: v.optional(v.array(CustomFeeSchema)),
});

const ProductExtensionPointsSchema = v.object({
  massActions: v.optional(v.array(MassActionSchema)),
  gridColumns: v.optional(GridColumnsSchema),
});

const CustomerExtensionPointsSchema = v.object({
  massActions: v.optional(v.array(MassActionSchema)),
  gridColumns: v.optional(GridColumnsSchema),
});

const MassActionBannerSchema = v.object({
  actionId: nonEmptyStringValueSchema("banner mass action ID"),
  successMessage: v.optional(
    nonEmptyStringValueSchema("banner success message"),
  ),
  errorMessage: v.optional(nonEmptyStringValueSchema("banner error message")),
});

const OrderViewButtonBannerSchema = v.object({
  buttonId: nonEmptyStringValueSchema("banner order view button ID"),
  successMessage: v.optional(
    nonEmptyStringValueSchema("banner success message"),
  ),
  errorMessage: v.optional(nonEmptyStringValueSchema("banner error message")),
});

const BannerNotificationSchema = v.object({
  massActions: v.optional(
    v.object({
      order: v.optional(v.array(MassActionBannerSchema)),
      product: v.optional(v.array(MassActionBannerSchema)),
      customer: v.optional(v.array(MassActionBannerSchema)),
    }),
  ),
  orderViewButtons: v.optional(v.array(OrderViewButtonBannerSchema)),
});

/**
 * Schema for the Admin UI SDK registration parameters (for the `adminUiSdk.registration` config section).
 * @see https://developer.adobe.com/commerce/extensibility/admin-ui-sdk/extension-points/ for more details.
 */
export const AdminUiSdkRegistrationSchema = v.object({
  menuItems: v.optional(v.array(MenuItemSchema)),
  order: v.optional(OrderExtensionPointsSchema),
  product: v.optional(ProductExtensionPointsSchema),
  customer: v.optional(CustomerExtensionPointsSchema),
  bannerNotification: v.optional(BannerNotificationSchema),
});

/** Schema for Admin UI SDK configuration. */
export const AdminUiSdkSchema = v.object({
  registration: AdminUiSdkRegistrationSchema,
});

/** The Admin UI SDK configuration for an Adobe Commerce application. */
export type AdminUiSdkConfiguration = v.InferInput<typeof AdminUiSdkSchema>;

/** The Admin UI SDK registration object returned by the runtime action. */
export type AdminUiSdkRegistration = v.InferInput<
  typeof AdminUiSdkRegistrationSchema
>;

/** Admin UI SDK mass action configuration. */
export type MassAction = v.InferInput<typeof MassActionSchema>;

/** Admin UI SDK order view button configuration. */
export type OrderViewButton = v.InferInput<typeof OrderViewButtonSchema>;

/** Admin UI SDK custom fee configuration. */
export type CustomFee = v.InferInput<typeof CustomFeeSchema>;

/** Admin UI SDK grid columns configuration. */
export type GridColumns = v.InferInput<typeof GridColumnsSchema>;

/** Admin UI SDK banner notification configuration. */
export type BannerNotification = v.InferInput<typeof BannerNotificationSchema>;

/** Check if config has Admin UI SDK registration configuration. */
export function hasAdminUiSdk(
  config: CommerceAppConfigOutputModel,
): config is AdminUiSdkConfig {
  return (
    config.adminUiSdk !== undefined &&
    config.adminUiSdk.registration !== undefined
  );
}
