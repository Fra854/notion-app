import { useRef, useState } from 'react';

const THRESHOLD = 70;

export default function SwipeItem({ onDelete, children, className = '' }) {
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const active = useRef(false);

  function onTouchStart(e) {
    startX.current = e.touches[0].clientX;
    active.current = true;
    setDragging(true);
  }

  function onTouchMove(e) {
    if (!active.current) return;
    const delta = e.touches[0].clientX - startX.current;
    if (delta < 0) setDragX(Math.max(delta, -120));
  }

  function onTouchEnd() {
    active.current = false;
    setDragging(false);
    if (dragX < -THRESHOLD) {
      onDelete();
    }
    setDragX(0);
  }

  return (
    <div className={`swipe-wrap ${className}`} style={{ position: 'relative' }}>
      <div className="swipe-delete-bg">Elimina</div>
      <div
        className="swipe-content"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{
          transform: `translateX(${dragX}px)`,
          transition: dragging ? 'none' : 'transform 0.2s ease',
        }}
      >
        {children}
      </div>
    </div>
  );
}
