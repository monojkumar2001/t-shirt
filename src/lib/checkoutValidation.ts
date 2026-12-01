import type { CheckoutCustomer, CheckoutFormErrors } from "@/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[\d\s().-]{7,20}$/;

export function validateCheckoutCustomer(
  values: CheckoutCustomer,
): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.phone.trim()) {
    errors.phone = "Phone is required.";
  } else if (!PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.shippingAddress.trim()) {
    errors.shippingAddress = "Shipping address is required.";
  }

  return errors;
}

export function hasCheckoutErrors(errors: CheckoutFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function normalizeCheckoutCustomer(
  values: CheckoutCustomer,
): CheckoutCustomer {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    shippingAddress: values.shippingAddress.trim(),
  };
}
