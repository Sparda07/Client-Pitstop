import "./admin.css";

export const metadata = {
  title: "Stock manager – PitStop 1216",
  robots: { index: false, follow: false },
  icons: { icon: "/images/favicon.png" },
};

export default function AdminRootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300..700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
