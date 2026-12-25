import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Script from "next/script";
import { Inter, Fraunces } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

const serif = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div>
      {/* On :root, because that is where globals.css builds --font-sans / --font-serif. */}
      <style jsx global>{`
        :root {
          --font-geist: ${inter.style.fontFamily};
          --font-serif-display: ${serif.style.fontFamily};
        }
      `}</style>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-81JL9108VP"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', 'G-81JL9108VP');
        `}
      </Script>
      <Component {...pageProps} />
    </div>
  );
}
