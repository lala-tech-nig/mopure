import "./globals.css";

export const metadata = {
  title: "Mopure Integrated Limited - Professional Cleaning Services & E-Commerce",
  description: "Premium cleaning and fumigation services for home, office, post-construction and event settings, paired with high-quality beauty, appliances, security, and lifestyle products.",
  keywords: "cleaning service, post construction, office sanitation, fumigation, upholstery, Mopure, ecommerce, household appliances",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}

