"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import {
  hasCheckoutErrors,
  validateCheckoutCustomer,
} from "@/lib/checkoutValidation";
import { buildOrderDraft, submitOrderDraft } from "@/services/orders";
import type { CheckoutCustomer, CheckoutFormErrors } from "@/types";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";

const INITIAL_VALUES: CheckoutCustomer = {
  name: "",
  email: "",
  phone: "",
  shippingAddress: "",
};

export function CheckoutForm() {
  const router = useRouter();
  const { items, lines, totals, isEmpty, formatMoney, clear, hasHydrated } =
    useCart();
  const [values, setValues] = useState<CheckoutCustomer>(INITIAL_VALUES);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = useMemo(
    () => hasHydrated && !isEmpty && !isSubmitting,
    [hasHydrated, isEmpty, isSubmitting],
  );

  const updateField = <K extends keyof CheckoutCustomer>(
    key: K,
    value: CheckoutCustomer[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    setSubmitError(null);
    setStatusMessage(null);
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setStatusMessage(null);

    if (isEmpty) {
      setSubmitError("Your cart is empty. Add items before checking out.");
      return;
    }

    const nextErrors = validateCheckoutCustomer(values);
    setErrors(nextErrors);
    if (hasCheckoutErrors(nextErrors)) return;

    setIsSubmitting(true);
    try {
      const draft = buildOrderDraft(values, items);
      const result = await submitOrderDraft(draft);
      setStatusMessage(result.reason);
      clear();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to prepare the order draft.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!hasHydrated) {
    return (
      <div className="checkout-loading" aria-live="polite">
        Loading your cart…
      </div>
    );
  }

  if (isEmpty && !statusMessage) {
    return (
      <div className="checkout-empty">
        <h1>Checkout</h1>
        <p>Your cart is empty. Return to the showroom to continue shopping.</p>
        <Link href="/" className="btn-primary checkout-empty__cta">
          Back to Showroom
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-grid">
      <section className="checkout-panel">
        <header className="checkout-panel__header">
          <p className="checkout-panel__eyebrow">Secure details</p>
          <h1>Checkout</h1>
          <p>
            Enter your contact and shipping details. Payment processing will be
            added when the store API is connected.
          </p>
        </header>

        {statusMessage ? (
          <div className="checkout-status" role="status">
            <h2>Order draft saved locally</h2>
            <p>{statusMessage}</p>
            <p className="checkout-status__note">
              No payment was taken. Your cart has been cleared for this session.
            </p>
            <div className="checkout-status__actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => router.push("/")}
              >
                Return to Showroom
              </button>
            </div>
          </div>
        ) : (
          <form className="checkout-form" onSubmit={onSubmit} noValidate>
            <label className="checkout-field">
              <span>Full name</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name ? (
                <em className="checkout-field__error">{errors.name}</em>
              ) : null}
            </label>

            <label className="checkout-field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email ? (
                <em className="checkout-field__error">{errors.email}</em>
              ) : null}
            </label>

            <label className="checkout-field">
              <span>Phone</span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                value={values.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone ? (
                <em className="checkout-field__error">{errors.phone}</em>
              ) : null}
            </label>

            <label className="checkout-field">
              <span>Shipping address</span>
              <textarea
                name="shippingAddress"
                autoComplete="street-address"
                rows={4}
                value={values.shippingAddress}
                onChange={(event) =>
                  updateField("shippingAddress", event.target.value)
                }
                aria-invalid={Boolean(errors.shippingAddress)}
              />
              {errors.shippingAddress ? (
                <em className="checkout-field__error">
                  {errors.shippingAddress}
                </em>
              ) : null}
            </label>

            {submitError ? (
              <p className="checkout-form__error" role="alert">
                {submitError}
              </p>
            ) : null}

            <button
              type="submit"
              className="btn-primary"
              disabled={!canSubmit}
            >
              {isSubmitting ? "Preparing order…" : "Place order draft"}
            </button>
            <p className="checkout-form__disclaimer">
              This submits your details for a draft order only. It does not
              charge a card or complete payment.
            </p>
          </form>
        )}
      </section>

      {!statusMessage ? (
        <CheckoutSummary
          lines={lines}
          totals={totals}
          formatMoney={formatMoney}
        />
      ) : null}
    </div>
  );
}
