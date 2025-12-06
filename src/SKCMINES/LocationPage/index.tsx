import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import VideoUploadEl from "../VideoUpoad"; // ✅ use VideoUploadEl instead of ImageUploadEl
import "./index.css";

interface Location {
  _id?: string;
  title: string;
  address: string;
  imageUrl?: string; // ✅ renamed for clarity
}

const LocationPage: React.FC = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // For editing/adding
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch all locations
  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/locationpage`
      );
      setLocations(res.data.data || []);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  // Delete location
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this location?")) return;
    const token = Cookies.get("token");
    if (!token) return alert("Unauthorized");

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/locationpage/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchLocations();
    } catch (err) {
      console.error(err);
      alert("Failed to delete location");
    }
  };

  // Save or update location
  const handleSaveLocation = async () => {
    if (!editingLocation?.title || !editingLocation.address) {
      alert("Please fill in all fields");
      return;
    }

    setIsSaving(true);
    const token = Cookies.get("token");
    if (!token) return alert("Unauthorized");

    try {
      if (editingLocation._id) {
        // Update existing
        await axios.patch(
          `${import.meta.env.VITE_API_BASE_URL}/locationpage/${editingLocation._id}`,
          editingLocation,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        // Add new
        await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/locationpage`,
          editingLocation,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      setEditingLocation(null);
      fetchLocations();
    } catch (err) {
      console.error(err);
      alert("Failed to save location");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="location-page-container">
      <h1>Locations</h1>

      <button
        className="add-location-btn"
        onClick={() =>
          setEditingLocation({ title: "", address: "", imageUrl: "" })
        }
      >
        Add Location
      </button>

      {loading && <p>Loading...</p>}
      {error && <p>Error fetching locations.</p>}

      <div className="location-cards-container">
        {locations.map((loc) => (
          <div key={loc._id} className="location-card">
            {/* Video Preview */}
            {loc.imageUrl ? (
              <video
                src={loc.imageUrl}
                controls
                className="video-thumbnail"
              />
            ) : (
              <div className="video-thumbnail-placeholder">No Video</div>
            )}

            {/* Title & Address */}
            <h3>{loc.title}</h3>
            <p>{loc.address}</p>

            {/* Actions */}
            <div className="location-card-actions">
              <button onClick={() => setEditingLocation(loc)}>Edit</button>
              {loc._id && (
                <button onClick={() => handleDelete(loc._id!)}>Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Add/Edit */}
      {editingLocation && (
        <div className="edit-location-modal">
          <h2>{editingLocation._id ? "Edit Location" : "Add Location"}</h2>

          <label>
            Name:
            <input
              type="text"
              value={editingLocation.title}
              onChange={(e) =>
                setEditingLocation({ ...editingLocation, title: e.target.value })
              }
            />
          </label>

          <label>
            Address:
            <input
              type="text"
              value={editingLocation.address}
              onChange={(e) =>
                setEditingLocation({
                  ...editingLocation,
                  address: e.target.value,
                })
              }
            />
          </label>

          <label>Upload Location Video:</label>
          <VideoUploadEl
            data={{
              id: "locationVideo",
              text: "Upload Video",
              urlText: editingLocation.imageUrl || "",
            }}
            gettingRemoteUrl={(_id, url) =>
              setEditingLocation({ ...editingLocation, imageUrl: url })
            }
          />

          <div className="edit-location-actions">
            <button onClick={handleSaveLocation} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button onClick={() => setEditingLocation(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationPage;
