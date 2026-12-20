import { useEffect, useState } from "react";
import { asset, type Item } from "./shared";
type Track = { tc: string; position: number; wave: number[] };
export function Timeline({ clip }: { clip: Item }) {
  const [track, set] = useState<Track>();
  useEffect(() => {
    let live = true;
    set(undefined);
    if (/^(?:media|studio)\/(volt|nexus|aura)\.webp$/.test(clip.cover))
      fetch(
        asset(
          clip.cover.replace("studio/", "media/").replace(".webp", ".json"),
        ),
      )
        .then((r) => r.json())
        .then((data) => {
          if (live) set(data);
        })
        .catch(() => {});
    return () => {
      live = false;
    };
  }, [clip.cover]);
  return (
    <div className="timeline">
      <div className="register">
        <b>
          {clip.category === "YouTube"
            ? "16:9 YOUTUBE"
            : clip.category === "Product Motion"
              ? "PRODUCT MOTION"
              : "9:16 REELS"}
        </b>
        <span>{track?.tc}</span>
      </div>
      {track && (
        <div className="audio">
          {track.wave.map((v, i) => (
            <i key={i} style={{ height: Math.max(v, 3) + "%" }} />
          ))}
          <b style={{ left: track.position * 100 + "%" }} />
        </div>
      )}
    </div>
  );
}
