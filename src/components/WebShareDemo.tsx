import { useState } from 'react';

export default function WebShareDemo() {
  const [message, setMessage] = useState('Just testing a lightweight PWA demo.');
  const [status, setStatus] = useState('');

  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  const handleShare = async () => {
    if (!canShare) {
      setStatus('Web Share API not supported in this browser.');
      return;
    }

    try {
      await navigator.share({
        title: 'Basic PWA Demo',
        text: message,
        url: window.location.href
      });
      setStatus('Share sheet opened successfully.');
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setStatus('Share canceled.');
      } else {
        setStatus((error as Error).message);
      }
    }
  };

  return (
    <div>
      <p>Use the Web Share API to push this demo link/text to native share targets.</p>
      <textarea rows={3} value={message} onChange={(event) => setMessage(event.target.value)} />
      <button onClick={handleShare} disabled={!canShare}>
        Share Demo
      </button>
      {!canShare && <small>This browser does not expose navigator.share.</small>}
      {status && <small>{status}</small>}
    </div>
  );
}
