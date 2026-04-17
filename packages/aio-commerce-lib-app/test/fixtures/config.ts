import type { ApplicationMetadata } from "#config/index";
import type { CommerceAppConfigOutputModel } from "#config/schema/app";

/** Base metadata for test configs. */
export const mockMetadata = {
  id: "test-app",
  displayName: "Test App",
  description: "A test application",
  version: "1.0.0",
} satisfies ApplicationMetadata;

/** Business configuration part */
const businessConfigPart = {
  schema: [
    {
      name: "testField",
      label: "Test Field",
      type: "text",
      default: "default value",
    },
  ],
} satisfies CommerceAppConfigOutputModel["businessConfig"];

/** Commerce eventing configuration part. */
const commerceEventingPart = {
  commerce: [
    {
      provider: {
        label: "Commerce Events Provider",
        description: "Provides commerce events",
      },
      events: [
        {
          name: "plugin.order_placed",
          label: "Order Placed",
          fields: [{ name: "order_id" }, { name: "customer_id" }],
          runtimeActions: ["my-package/handle-order"],
          description: "Triggered when an order is placed",
        },
      ],
    },
  ],
} satisfies CommerceAppConfigOutputModel["eventing"];

/** External eventing configuration part. */
const externalEventingPart = {
  external: [
    {
      provider: {
        label: "External Events Provider",
        description: "Provides external events",
      },
      events: [
        {
          name: "external_event",
          label: "External Event",
          description: "An external event",
          runtimeActions: ["my-package/handle-external-event"],
        },
      ],
    },
  ],
} satisfies CommerceAppConfigOutputModel["eventing"];

/** Webhooks configuration part. */
const webhooksPart = [
  {
    label: "Order Created Webhook",
    description: "Webhook for order created",
    runtimeAction: "my-package/handle-webhook",
    requireAdobeAuth: true,
    category: "modification" as const,
    webhook: {
      webhook_method: "plugin.order.api.order_created",
      webhook_type: "after",
      batch_name: "default",
      hook_name: "order_created",
      method: "POST",
    },
  },
] satisfies CommerceAppConfigOutputModel["webhooks"];

const installationPart = {
  messages: {
    preInstallation: "Preparing to install",
    postInstallation: "Installation complete",
  },

  customInstallationSteps: [
    {
      script: "./my-script.js",
      name: "My Script",
      description: "A test script",
    },
  ],
} satisfies CommerceAppConfigOutputModel["installation"];

const adminUiSdkPart = {
  registration: {
    menuItems: [
      {
        id: "test-menu-item",
        title: "Test Menu Item",
        parent: "test-parent",
        sortOrder: 1,
        sandbox: "allow-modals",
        isSection: false,
      },
    ],
    order: {
      massActions: [
        {
          actionId: "test-order-mass-action",
          label: "Order Mass Action",
          title: "Order Action Title",
          confirm: {
            title: "Confirm Order Action",
            message: "Continue with the order action?",
          },
          path: "#/order-mass-action",
          selectionLimit: 10,
          displayIframe: true,
          timeout: 15,
          sandbox: "allow-modals",
        },
      ],
      gridColumns: {
        data: { meshId: "orders-mesh" },
        properties: [
          {
            label: "External Status",
            columnId: "external_status",
            type: "string",
            align: "left",
          },
        ],
      },
      viewButtons: [
        {
          buttonId: "test-order-view-button",
          label: "Capture Payment",
          confirm: { message: "Capture payment now?" },
          path: "#/capture-payment",
          level: 0,
          sortOrder: 80,
          displayIframe: true,
          timeout: 20,
          sandbox: "allow-popups",
        },
      ],
      customFees: [
        {
          id: "test-custom-fee",
          label: "Handling Fee",
          value: 1.25,
          orderMinimumAmount: 0,
          applyFeeOnLastInvoice: false,
          applyFeeOnLastCreditMemo: true,
        },
      ],
    },
    product: {
      massActions: [
        {
          actionId: "test-product-mass-action",
          label: "Product Mass Action",
          title: "Product Action Title",
          confirm: {
            title: "Confirm Product Action",
            message: "Continue with the product action?",
          },
          path: "#/product-mass-action",
          selectionLimit: 25,
          displayIframe: true,
          timeout: 10,
          sandbox: "allow-modals",
        },
      ],
      gridColumns: {
        data: { meshId: "products-mesh" },
        properties: [
          {
            label: "External SKU",
            columnId: "external_sku",
            type: "string",
            align: "center",
          },
        ],
      },
    },
    customer: {
      massActions: [
        {
          actionId: "test-customer-mass-action",
          label: "Customer Mass Action",
          title: "Customer Action Title",
          confirm: {
            title: "Confirm Customer Action",
            message: "Continue with the customer action?",
          },
          path: "#/customer-mass-action",
          selectionLimit: 5,
          displayIframe: false,
          timeout: 5,
          sandbox: "allow-modals",
        },
      ],
      gridColumns: {
        data: { meshId: "customers-mesh" },
        properties: [
          {
            label: "Loyalty Tier",
            columnId: "loyalty_tier",
            type: "string",
            align: "right",
          },
        ],
      },
    },
    bannerNotification: {
      massActions: {
        order: [
          {
            actionId: "test-order-mass-action",
            successMessage: "Order action complete",
            errorMessage: "Order action failed",
          },
        ],
        product: [
          {
            actionId: "test-product-mass-action",
            successMessage: "Product action complete",
            errorMessage: "Product action failed",
          },
        ],
        customer: [
          {
            actionId: "test-customer-mass-action",
            successMessage: "Customer action complete",
            errorMessage: "Customer action failed",
          },
        ],
      },
      orderViewButtons: [
        {
          buttonId: "test-order-view-button",
          successMessage: "Button action complete",
          errorMessage: "Button action failed",
        },
      ],
    },
  },
} satisfies CommerceAppConfigOutputModel["adminUiSdk"];

/** Minimal valid config with only required metadata fields. */
export const minimalValidConfig = {
  metadata: mockMetadata,
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with business configuration. */
export const configWithBusinessConfig = {
  metadata: { ...mockMetadata, id: "test-app-business-config" },
  businessConfig: businessConfigPart,
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with eventing.commerce configured. */
export const configWithCommerceEventing = {
  metadata: { ...mockMetadata, id: "test-app-commerce-events" },
  eventing: commerceEventingPart,
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with eventing.external configured. */
export const configWithExternalEventing = {
  metadata: { ...mockMetadata, id: "test-app-external-events" },
  eventing: externalEventingPart,
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with Admin UI SDK configured. */
export const configWithAdminUiSdk = {
  metadata: { ...mockMetadata, id: "test-app-admin-ui-sdk" },
  adminUiSdk: adminUiSdkPart,
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with webhooks configured. */
export const configWithWebhooks = {
  metadata: { ...mockMetadata, id: "test-app-webhooks" },
  webhooks: webhooksPart,
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with both commerce and external eventing. */
export const configWithFullEventing = {
  metadata: { ...mockMetadata, id: "test-app-full-eventing" },
  eventing: {
    ...commerceEventingPart,
    ...externalEventingPart,
  },
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with both eventing and webhooks configured. */
export const configWithEventingAndWebhooks = {
  metadata: { ...mockMetadata, id: "test-app-full" },
  eventing: {
    ...commerceEventingPart,
    ...externalEventingPart,
  },
  webhooks: webhooksPart,
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with a single custom installation script — for focused workflow tests. */
export const configWithOneScript = {
  metadata: { ...mockMetadata, id: "test-one-script" },
  installation: installationPart,
} satisfies CommerceAppConfigOutputModel;

/** Config fixture with custom installation steps. */
export const configWithCustomInstallationSteps = {
  metadata: { ...mockMetadata, id: "test-app-with-custom-installation-steps" },
  installation: {
    customInstallationSteps: [
      {
        script: "./demo-success.js",
        name: "Demo Success",
        description: "Success script",
      },
      {
        script: "./demo-error.js",
        name: "Demo Error",
        description: "Error script",
      },
    ],
  },
} satisfies CommerceAppConfigOutputModel;

/** Full config fixture with all parts configured. */
export const fullConfig = {
  metadata: { ...mockMetadata, id: "full-config-app" },
  businessConfig: businessConfigPart,
  eventing: {
    ...commerceEventingPart,
    ...externalEventingPart,
  },
  adminUiSdk: adminUiSdkPart,
  webhooks: webhooksPart,
  installation: installationPart,
} satisfies CommerceAppConfigOutputModel;

export function createMockMetadata(
  id: string,
  overrides: Partial<ApplicationMetadata> = {},
): ApplicationMetadata {
  return {
    ...mockMetadata,
    id,
    ...overrides,
  };
}

export function createCommerceEventConfig(
  name: string,
  overrides?: Partial<{
    label: string;
    description: string;
    runtimeActions: string[];
    fields: Array<{ name: string }>;
  }>,
) {
  return {
    metadata: minimalValidConfig.metadata,
    eventing: {
      commerce: [
        {
          provider: {
            label: "Commerce Provider",
            description: "Commerce events",
          },
          events: [
            {
              name,
              label: overrides?.label ?? "My Event",
              fields: overrides?.fields ?? [{ name: "field" }],
              runtimeActions: overrides?.runtimeActions ?? [
                "my-package/action",
              ],
              description: overrides?.description ?? "Plugin event",
            },
          ],
        },
      ],
    },
  };
}

export function createConfigWithTwoCommerceEventingSources() {
  return {
    ...configWithCommerceEventing,
    eventing: {
      commerce: [
        ...configWithCommerceEventing.eventing.commerce,
        {
          provider: {
            label: "Second Commerce Events Provider",
            description: "Provides additional commerce events",
          },
          events: [
            {
              name: "plugin.order_cancelled",
              label: "Order Cancelled",
              fields: [{ name: "order_id" }],
              runtimeActions: ["my-package/handle-order-cancelled"],
              description: "Triggered when an order is cancelled",
            },
          ],
        },
      ],
    },
  } satisfies CommerceAppConfigOutputModel;
}
