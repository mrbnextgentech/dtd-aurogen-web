import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Auregon",
    template: "%s",
  },
  description:
    "Auregon — AI Agency & Technology theme, mirrored to Next.js from the official live demo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Theme package CSS — keep as link tags so Elementor classnames resolve identically. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link
          rel="stylesheet"
          href="/wp-content/themes/auregon/assets/css/style.css"
        />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link
          rel="stylesheet"
          href="/wp-content/themes/auregon/assets/css/grid.css"
        />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link
          rel="stylesheet"
          href="/wp-content/themes/auregon/assets/css/libs/animate.min.css"
        />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link
          rel="stylesheet"
          href="/wp-content/themes/auregon/assets/fonts/bootstrap-icons/css/bootstrap-icons.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
