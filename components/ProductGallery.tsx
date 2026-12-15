"use client";
import { useState } from "react";

export default function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const src = images[active];
  return (
    <div className="gallery">
      {src ? <img className="main" src={src} alt={alt} /> : <div className="main" />}
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((url, i) => (
            <button
              type="button"
              key={url}
              className={`thumb-btn ${i === active ? "on" : ""}`}
              onClick={() => setActive(i)}
              aria-label={`Image ${i + 1}`}
            >
              <img src={url} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
