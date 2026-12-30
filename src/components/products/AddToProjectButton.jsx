import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PROJECT_ROOMS } from "../../utils/projectSharing";
import { useProjectBuilder } from "../../context/ProjectBuilderContext";
import { useUserEngagement } from "../../context/UserEngagementContext";

export default function AddToProjectButton({
  product,
  variant = "card",
  showRoomPicker = false,
  defaultRoom = "Unassigned"
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUserEngagement();
  const { addToProject, queuePendingProjectItem, getProductProjectQty } = useProjectBuilder();
  const [selectedRoom, setSelectedRoom] = useState(defaultRoom);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedRoom(defaultRoom);
  }, [defaultRoom]);

  const totalQty = product?.id ? getProductProjectQty(product.id) : 0;

  useEffect(() => {
    if (!justAdded) return undefined;
    const timer = window.setTimeout(() => setJustAdded(false), 2400);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  if (!product?.id) return null;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      queuePendingProjectItem({
        productId: product.id,
        room: selectedRoom,
        qty: 1,
        productName: product.name,
        returnTo: `${location.pathname}${location.search}`
      });
      navigate("/login?reason=project");
      return;
    }
    addToProject(product.id, selectedRoom, 1, product.name);
    setJustAdded(true);
  };

  if (variant === "detail") {
    return (
      <div className="project-detail-action">
        <div className="project-detail-action__controls">
          {showRoomPicker ? (
            <label className="project-detail-room-wrap">
              <span className="sr-only">Select room for {product.name}</span>
              <select
                className="project-detail-room-select"
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                aria-label={`Assign room for ${product.name}`}
              >
                {PROJECT_ROOMS.map((room) => (
                  <option key={room} value={room}>
                    {room}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <button
            type="button"
            className={`project-detail-add-btn ${justAdded ? "is-added" : ""}`}
            onClick={handleAdd}
          >
            <svg
              viewBox="0 0 24 24"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {justAdded ? (
                <polyline points="20 6 9 17 4 12" />
              ) : (
                <>
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </>
              )}
            </svg>
            <span>
              {justAdded
                ? "Added to Your Project"
                : totalQty > 0
                  ? `Add to Project (${totalQty})`
                  : "Add to Project"}
            </span>
          </button>
        </div>

        {justAdded || totalQty > 0 ? (
          <div className="project-detail-action__hint" role="status" aria-live="polite">
            <span>
              {justAdded
                ? `Added to your project (${selectedRoom}).`
                : `In your project: ${totalQty} item${totalQty === 1 ? "" : "s"}.`}
            </span>
            <Link to="/project" className="project-detail-action__link">
              Open Project Builder ↗
            </Link>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="project-card-action">
      <button
        type="button"
        className={`project-card-add-btn ${justAdded ? "is-added" : ""} ${totalQty > 0 ? "has-items" : ""}`}
        onClick={handleAdd}
        aria-label={`Add ${product.name} to project`}
      >
        <span>
          {justAdded
            ? "Added to Project ✓"
            : totalQty > 0
              ? `In Project (${totalQty}) · +1`
              : "+ Add to Project"}
        </span>
      </button>
      {justAdded ? (
        <Link
          to="/project"
          className="project-card-view-link"
          onClick={(e) => e.stopPropagation()}
        >
          View Project ↗
        </Link>
      ) : null}
    </div>
  );
}
