import { lazy, Suspense } from "react";
import { useTheme } from "../context/ThemeContext";

const Silk = lazy(() => import("./Silk"));

export default function SilkBackground({ children }) {
  const { theme } = useTheme();
  const isLight = theme === "light";

  // Static gradient fallback (also visible while lazy-loading or if WebGL2 fails)
  const fallbackBg = isLight
    ? "radial-gradient(circle at 12% 10%, rgba(145, 118, 255, 0.28), transparent 45%), radial-gradient(circle at 88% 85%, rgba(255, 138, 120, 0.3), transparent 45%), linear-gradient(135deg, #efe9ff 0%, #e6dcff 52%, #ffe6dc 100%)"
    : "radial-gradient(circle at 12% 10%, rgba(124, 92, 252, 0.45), transparent 42%), radial-gradient(circle at 88% 85%, rgba(255, 122, 107, 0.28), transparent 44%), linear-gradient(135deg, #241744 0%, #3a236b 52%, #583174 100%)";

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        overflow: "hidden",
        background: fallbackBg,
      }}
    >
      {/* Animated Silk layer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
        }}
      >
        <Suspense fallback={null}>
          <Silk
            color={isLight ? "#8f75f5" : "#5227FF"}
            sheenColor="#ffffff"
            speed={5}
            scale={1}
            rotation={0}
            sheen={0.5}
            depth={0.5}
            glow={0.3}
            noiseIntensity={1.5}
            mouseInteraction
            clickRipple={false}
            intro
            ripple={1}
            wave={1}
            variation={0}
            interactionStrength={1}
            fade={0}
            lightMode={isLight}
            dpr={1.5}
          />
        </Suspense>
      </div>

      {/* Subtle readability overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          background: isLight
            ? "rgba(255, 250, 255, 0.24)"
            : "rgba(18, 10, 38, 0.28)",
        }}
      />

      {/* Page content above background */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "1.5rem",
        }}
      >
        {children}
      </div>
    </div>
  );
}