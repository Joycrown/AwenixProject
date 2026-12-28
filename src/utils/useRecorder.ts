import { useEffect, useRef, useState } from "react";

const MAX_SECONDS = 30;

export const canRecord =
  typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);

/** Records from the microphone, stopping by itself after 30 seconds. */
export const useRecorder = (
  onRecorded: (audio: Blob) => void,
  onError: (message: string) => void
) => {
  // True while the phone asks for permission or turns the microphone on
  const [starting, setStarting] = useState(false);
  const [recording, setRecording] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(MAX_SECONDS);
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(true);

  const stop = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  };

  // Leaving the page turns the microphone off and drops the recording
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stop();
    };
  }, []);

  useEffect(() => {
    if (!recording) return;
    const endsAt = Date.now() + MAX_SECONDS * 1000;
    const timer = setInterval(() => {
      const left = Math.ceil((endsAt - Date.now()) / 1000);
      setSecondsLeft(Math.max(left, 0));
      if (left <= 0) stop();
    }, 250);
    return () => clearInterval(timer);
  }, [recording]);

  const start = async () => {
    if (starting || recording) return;
    setStarting(true);
    let stream: MediaStream | undefined;
    const release = () => stream?.getTracks().forEach((track) => track.stop());

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        release();
        return;
      }
      const chunks: Blob[] = [];
      const current = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      current.ondataavailable = ({ data }) => chunks.push(data);
      current.onstop = () => {
        release();
        if (!mounted.current) return;
        setRecording(false);
        onRecorded(new Blob(chunks, { type: current.mimeType }));
      };
      current.start();
      recorder.current = current;
      setSecondsLeft(MAX_SECONDS);
      setRecording(true);
    } catch (error) {
      release();
      const blocked = error instanceof DOMException && error.name === "NotAllowedError";
      onError(
        blocked
          ? "Allow the microphone for this app in your phone or browser settings, or type your order."
          : "We couldn't use your microphone. Please type your order."
      );
    } finally {
      setStarting(false);
    }
  };

  return { starting, recording, secondsLeft, start, stop };
};
