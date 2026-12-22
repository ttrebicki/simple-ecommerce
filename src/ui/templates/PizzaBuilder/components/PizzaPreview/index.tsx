"use client";

import dynamic from "next/dynamic";
import { Component, ReactNode, Ref, useCallback, useState } from "react";
import { IPizzaConfig } from "@/lib/pizza/config";
import { describePizza } from "@/lib/pizza/helpers";
import Loader from "@/ui/reusable/Loader";
import type { ISnapshotHandle } from "../../scene/Snapshot";
import type { CameraView } from "../../scene/CameraRig";

// three.js is only downloaded on this page, after the options can be used.
const PizzaScene = dynamic(() => import("../../scene"), { ssr: false });

/** Ordering has to work without the preview, e.g. when WebGL is turned off. */
class PreviewBoundary extends Component<
  { children: ReactNode },
  { hasFailed: boolean }
> {
  state = { hasFailed: false };

  static getDerivedStateFromError = () => ({ hasFailed: true });

  componentDidCatch(error: Error) {
    console.error(error);
  }

  render() {
    if (!this.state.hasFailed) return this.props.children;

    return (
      <p className="flex h-full items-center justify-center p-8 text-center text-muted">
        {
          "The 3D preview doesn't work on this device. You can still build your pizza and order it."
        }
      </p>
    );
  }
}

const VIEWS: { id: CameraView; label: string }[] = [
  { id: "angle", label: "Side" },
  { id: "top", label: "Top" },
];

interface IPizzaPreviewProps {
  config: IPizzaConfig;
  snapshotRef: Ref<ISnapshotHandle>;
}

export const PizzaPreview = ({ config, snapshotRef }: IPizzaPreviewProps) => {
  const [camera, setCamera] = useState<{ view: CameraView; key: number }>({
    view: "angle",
    key: 0,
  });
  const [isReady, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);

  return (
    <div className="relative h-full overflow-hidden rounded-panel bg-surface">
      <PreviewBoundary>
        {!isReady && (
          <div className="absolute inset-0 flex">
            <Loader />
          </div>
        )}
        <div
          className={`h-full transition-opacity duration-500 ${
            isReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <PizzaScene
            config={config}
            view={camera.view}
            viewKey={camera.key}
            label={`3D preview: ${describePizza(config)}`}
            onReady={handleReady}
            snapshotRef={snapshotRef}
          />
        </div>
        <div className="absolute right-3 bottom-3 flex rounded-control bg-page p-1">
          {VIEWS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={camera.view === id}
              onClick={() => setCamera(({ key }) => ({ view: id, key: key + 1 }))}
              className="min-h-9 rounded-lg px-3 text-sm font-medium tracking-normal text-muted aria-pressed:bg-surface aria-pressed:text-text"
            >
              {label}
            </button>
          ))}
        </div>
      </PreviewBoundary>
    </div>
  );
};
