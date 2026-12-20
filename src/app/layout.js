import "./globals.css";
import localFont from "next/font/local";
import { AuthProvider } from "./Provider";
import ContextUserData from "@/ContextUser";
import { webName, webTagline } from "./components/globalDetails";

// Plus Jakarta Sans (variable weight), bundled with the app so builds don't need Google Fonts
const sans = localFont({
  src: "./fonts/PlusJakartaSans-latin.woff2",
  weight: "200 800",
  variable: "--font-sans",
  display: "swap",
});

export const metadata = {
  title: {
    default: `${webName} · ${webTagline}`,
    template: `%s · ${webName}`,
  },
  description: "An e-learning platform for schools: a private library for study material, with AI voice that reads notes aloud.",
  icons: {
    icon: '/logo-mark.svg',
    apple: '/logo-mark.svg',
  }
};

export const viewport = {
  themeColor: "#6A4385",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="font-sans">
        <AuthProvider>
          <ContextUserData>
            {children}
          </ContextUserData>
        </AuthProvider>
      </body>
    </html>
  );
}
