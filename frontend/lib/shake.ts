type ShakeCallback = () => void;

interface ShakeOptions {
  threshold?: number;
  requiredShakes?: number;
  timeWindow?: number;
}

export function createShakeDetector(
  onShake: ShakeCallback,
  options: ShakeOptions = {}
) {
  const { threshold = 15, requiredShakes = 3, timeWindow = 1000 } = options;

  let lastX = 0;
  let lastY = 0;
  let lastZ = 0;
  let lastTime = 0;
  const shakeTimestamps: number[] = [];
  let listening = false;

  function handleMotion(e: DeviceMotionEvent) {
    // Prefer acceleration (without gravity) — more reliable on Android
    const acc = (e.acceleration?.x !== null && e.acceleration?.y !== null && e.acceleration?.z !== null)
      ? e.acceleration
      : e.accelerationIncludingGravity;
    if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

    const now = Date.now();
    const timeDelta = now - lastTime;
    if (timeDelta < 50) return; // Throttle

    const deltaX = Math.abs(acc.x - lastX);
    const deltaY = Math.abs(acc.y - lastY);
    const deltaZ = Math.abs(acc.z - lastZ);
    const totalDelta = deltaX + deltaY + deltaZ;

    lastX = acc.x;
    lastY = acc.y;
    lastZ = acc.z;
    lastTime = now;

    if (totalDelta > threshold) {
      shakeTimestamps.push(now);

      // Remove old timestamps outside the time window
      while (
        shakeTimestamps.length > 0 &&
        shakeTimestamps[0] < now - timeWindow
      ) {
        shakeTimestamps.shift();
      }

      if (shakeTimestamps.length >= requiredShakes) {
        shakeTimestamps.length = 0;
        onShake();
      }
    }
  }

  async function requestPermission(): Promise<boolean> {
    // iOS 13+ requires explicit permission
    if (
      typeof DeviceMotionEvent !== "undefined" &&
      "requestPermission" in DeviceMotionEvent &&
      typeof (DeviceMotionEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission === "function"
    ) {
      try {
        const permission = await (
          DeviceMotionEvent as unknown as { requestPermission: () => Promise<string> }
        ).requestPermission();
        return permission === "granted";
      } catch {
        return false;
      }
    }
    // Non-iOS or older iOS — permission not needed
    return true;
  }

  function start() {
    if (listening) return;
    listening = true;
    window.addEventListener("devicemotion", handleMotion);
  }

  function stop() {
    listening = false;
    window.removeEventListener("devicemotion", handleMotion);
    shakeTimestamps.length = 0;
  }

  function isAvailable(): boolean {
    return typeof DeviceMotionEvent !== "undefined";
  }

  return { start, stop, requestPermission, isAvailable };
}
