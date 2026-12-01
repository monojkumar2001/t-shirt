import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review your Vitrine cart and submit contact and shipping details for an order draft.",
  openGraph: {
    title: "Checkout | Vitrine",
    description:
      "Complete your Vitrine order draft with contact and shipping details.",
  },
};

export default function CheckoutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
