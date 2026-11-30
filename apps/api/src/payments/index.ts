import { env } from "../env";
import { createFakeGateway } from "./fake";
import type { PaymentProvider } from "./types";
import { createZarinpal } from "./zarinpal";
import { HttpError } from "../lib/http";

export type { PaymentProvider } from "./types";
export { PaymentGatewayError } from "./types";

/** The configured platform gateway (template sales). */
export const paymentProvider: PaymentProvider =
  env.payment.provider === "zarinpal"
    ? createZarinpal({ merchantId: env.payment.merchantId, sandbox: env.payment.sandbox })
    : env.payment.provider === "none"
      ? noGateway()
      : createFakeGateway(env.appUrl);

/** No online payment configured: starting one is refused with a clear message. */
function noGateway(): PaymentProvider {
  const off = () => Promise.reject(new HttpError(503, "PAYMENTS_DISABLED", "پرداخت آنلاین فعلاً فعال نیست"));
  return { name: "none", request: off, verify: off };
}

export const callbackUrl = () => `${env.appUrl}/api/payments/callback`;
