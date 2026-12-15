import { useEffect, useRef, useState } from "react";
interface ScrollModel {
  draw(t: number): void;
  dispose(): void;
}
interface Story {
  thresholds: number[];
  poses: number[];
  load: (canvas: HTMLCanvasElement) => Promise<ScrollModel>;
}
const clamp = (n: number) => Math.max(0, Math.min(1, n));
export function useScrollModel(story: Story) {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState(0);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const el = track.current!,
      surface = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let scene: ScrollModel | undefined;
    let stopped = false,
      frame = 0,
      last = -1;
    function paint() {
      frame = 0;
      const box = el.getBoundingClientRect();
      const height = el.firstElementChild!.clientHeight;
      const t = clamp(-box.top / Math.max(1, box.height - height));
      const step = story.thresholds.filter((value) => t >= value).length;
      setStage(step);
      el.style.setProperty("--progress", String(t));
      el.style.setProperty(
        "--enter",
        String(clamp(1 - box.top / (height * 0.34))),
      );
      el.toggleAttribute(
        "data-active",
        box.top < height * 0.28 || motion.matches,
      );
      const pose = motion.matches ? story.poses[step] : t;
      if (scene && pose !== last) {
        scene.draw(pose);
        last = pose;
      }
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const resize = new ResizeObserver(() => {
      last = -1;
      queue();
    });
    resize.observe(surface);
    const load = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        load.disconnect();
        story
          .load(surface)
          .then((model) => {
            if (stopped) {
              model.dispose();
              return;
            }
            scene = model;
            queue();
          })
          .catch(() => {
            if (!stopped) setFallback(true);
          });
      },
      { rootMargin: "100% 0px" },
    );
    load.observe(el);
    window.addEventListener("scroll", queue, { passive: true });
    motion.addEventListener("change", queue);
    queue();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      load.disconnect();
      resize.disconnect();
      scene?.dispose();
      window.removeEventListener("scroll", queue);
      motion.removeEventListener("change", queue);
    };
  }, [story]);
  return { track, canvas, stage, fallback };
}
