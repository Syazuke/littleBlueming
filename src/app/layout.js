import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { Navbar } from "./components/moleculs/Navbar";
import { Footer } from "./components/moleculs/Footer";
import { FloatingActions } from "./components/moleculs/FloatingActions";
import { Chrome } from "./components/moleculs/Chrome";
import AuthProvider from "./components/moleculs/AuthProvider";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "Little Blueming",
  description: "The Perfect Gift. Buket satin, artificial, makanan, dan uang.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={bricolage.variable}>
      <body>
        <AuthProvider>
          <Chrome>
            <Navbar />
          </Chrome>
          {children}
          <Chrome>
            <Footer />
            <FloatingActions />
          </Chrome>
        </AuthProvider>
      </body>
    </html>
  );
}
