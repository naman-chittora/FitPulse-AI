import "./globals.css";
export const metadata = {
  title: "FitPulse AI | Exercise Explorer",
  description: "Explore muscle groups, build workouts and track your training.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
