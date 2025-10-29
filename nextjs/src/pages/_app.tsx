import RootLayout from "@/components/layout/RootLayout";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { Analytics } from "@vercel/analytics/next";
import { AppProps } from "next/app";
import Head from "next/head";
import "../styles/globals.css";

function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>MindDeck - Advanced AI Chat Interface</title>
      </Head>
      <ThemeProvider>
        <RootLayout>
          <div className="min-h-screen">
            <Component {...pageProps} />
          </div>
        </RootLayout>
      </ThemeProvider>
      <Analytics />
    </>
  );
}

export default App;
