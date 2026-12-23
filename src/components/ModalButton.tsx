import {
  Suspense,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

interface ModalProps {
  openSignal: number;
  onReady: () => void;
}

interface Props {
  label: string;
  /** Starts the download of the modal before the click */
  preload: () => void;
  style?: CSSProperties;
  children: (modalProps: ModalProps) => ReactNode;
}

/** Button that loads its modal only when the visitor needs it. */
export default function ModalButton({
  label,
  preload,
  style,
  children,
}: Props) {
  const [openSignal, setOpenSignal] = useState(0);
  const [ready, setReady] = useState(false);
  const isOpening = openSignal > 0 && !ready;

  return (
    <>
      <button
        type="button"
        className="btn btn-outline"
        onClick={() => setOpenSignal((value) => value + 1)}
        onMouseEnter={preload}
        onFocus={preload}
        aria-busy={isOpening}
        disabled={isOpening}
        style={style}
      >
        {isOpening && <span className="btn-spinner" aria-hidden="true" />}
        <span>{label}</span>
      </button>

      {openSignal > 0 && (
        <Suspense fallback={null}>
          {children({ openSignal, onReady: () => setReady(true) })}
        </Suspense>
      )}
    </>
  );
}
