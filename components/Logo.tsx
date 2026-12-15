// Place the official Wave Accessories logo at public/images/logo.png.
// Keep its original aspect ratio: only height is set, width is automatic.
export default function Logo({ height = 40 }: { height?: number }) {
  return <img src="/images/logo.png" alt="Wave Accessories" style={{ height, width: "auto" }} />;
}
