export default function FinishSelector({ finishes = [], selectedId, onSelect }) {
  if (!finishes.length) return null;

  return (
    <div className="finish-swatches" role="radiogroup" aria-label="Select product finish">
      {finishes.map((finish) => {
        const active = finish.id === selectedId;
        return (
          <button
            key={finish.id}
            type="button"
            role="radio"
            aria-checked={active}
            className={`finish-swatch ${active ? "is-active" : ""}`}
            onClick={() => onSelect(finish.id)}
          >
            {finish.color ? (
              <span className="finish-swatch__dot" style={{ backgroundColor: finish.color }} />
            ) : null}
            <span>{finish.name}</span>
          </button>
        );
      })}
    </div>
  );
}

