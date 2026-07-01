// ─── Integration kind / status enums ─────────────────────────────────────────

/** Supported integration providers. */
export type IntegrationKind = "slack" | "stripe" | "google";

/** Current connection status of an integration for this workspace. */
export type IntegrationStatus =
  | "connected"
  | "disconnected"
  | "error"
  | "coming_soon";

// ─── API response types (snake_case — mirrors backend schemas exactly) ─────────

/**
 * Integration card record as returned by GET /integrations.
 *
 * `external_account_name` is null when the integration is not connected.
 * `connectable` is false for integrations that have no manual connect flow
 * (e.g. Stripe is linked automatically through billing; Google is coming_soon).
 */
export interface IntegrationCard {
  kind: IntegrationKind;
  display_name: string;
  description: string;
  category: string;
  status: IntegrationStatus;
  connectable: boolean;
  degraded: boolean;
  external_account_name: string | null;
}

/** List response from GET /integrations. */
export interface IntegrationListOut {
  items: IntegrationCard[];
}

/**
 * Response from POST /integrations/{kind}/connect.
 *
 * When `auth_url` is non-null, the caller must redirect the browser to it
 * (OAuth redirect). When null, the integration is already connected or does
 * not require an OAuth redirect flow.
 */
export interface ConnectResponse {
  auth_url: string | null;
  status: string;
}

/**
 * Response from GET /integrations/{kind}/config.
 *
 * `config` is raw JSONB from the backend; callers must cast it to the
 * appropriate typed config shape (StripeConfig or SlackConfig) based on `kind`.
 */
export interface ConfigResponse {
  kind: IntegrationKind;
  config: Record<string, unknown>;
}

/** Single Slack channel mapping entry: event kind → channel. */
export interface ChannelMapEntry {
  channel_id: string;
  channel_name: string;
}

/**
 * Request body for PATCH /integrations/{kind}/config.
 *
 * Both fields are optional; send only the fields you want to update.
 * `channel_map` keys are Slack event kind strings (e.g. "deal.stage_changed").
 */
export interface ConfigPatchRequest {
  config?: Record<string, unknown>;
  channel_map?: Record<string, ChannelMapEntry>;
}

// ─── Typed config shapes (parsed from ConfigResponse.config) ──────────────────

/**
 * Typed config for the Stripe integration.
 *
 * All numeric/date fields are null when on the free plan or when Stripe
 * has not yet been linked.
 */
export interface StripeConfig {
  plan: string;
  mrr: number | null;
  last_invoice: string | null;
  billing_portal_url: string | null;
}

/**
 * Typed config for the Slack integration.
 *
 * `channel_map` keys are Slack event kind strings; values are channel entries.
 * The map may be empty or partially populated when channels are not yet mapped.
 */
export interface SlackConfig {
  channel_map: Record<string, ChannelMapEntry>;
}
