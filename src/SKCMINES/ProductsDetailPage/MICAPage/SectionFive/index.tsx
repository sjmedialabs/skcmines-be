import React, { useState, useEffect } from "react"; 
import axios from "axios";
import Cookies from "js-cookie";
import VideoUploadEl from "../../../VideoUpoad";
import ImageUploadEl from "../../../ImageUpload";
import "./index.css";

const SectionFive: React.FC = () => {
  const [, setVideoUrl] = useState<string>("");
  const [, setThumbnailUrl] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Temp state to store newly uploaded files before saving
  const [tempVideoUrl, setTempVideoUrl] = useState<string>("");
  const [tempThumbnailUrl, setTempThumbnailUrl] = useState<string>("");

  // Fetch existing video & thumbnail on mount
  useEffect(() => {
    const fetchVideoData = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/micapage`);
        const section = res.data.sectionFour;
        if (section) {
          setVideoUrl(section.videoUrl || "");
          setThumbnailUrl(section.videoThumbnail || "");
          setTempVideoUrl(section.videoUrl || "");
          setTempThumbnailUrl(section.videoThumbnail || "");
        }
      } catch (error) {
        console.error("Error fetching sectionFive:", error);
      }
    };
    fetchVideoData();
  }, []);

  // Handle saving both video and thumbnail
  const handleSaveAll = async () => {
    if (!tempVideoUrl && !tempThumbnailUrl) {
      alert("Please upload at least one video or thumbnail.");
      return;
    }

    setIsUpdating(true);
    setErrorMessage("");

    try {
      const token = Cookies.get("token");
      if (!token) throw new Error("User not authenticated");

      await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/micapage`,
        {
          sectionName: "sectionFour",
          data: {
            videoUrl: tempVideoUrl,
            videoThumbnail: tempThumbnailUrl,
          },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setVideoUrl(tempVideoUrl);
      setThumbnailUrl(tempThumbnailUrl);

      alert("Video and thumbnail updated successfully!");
    } catch (error: any) {
      console.error("Update failed:", error);
      setErrorMessage(error.message || "Failed to update. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="section-five-container">
      <h2 className="section-five-heading">MICA Page - Video Section</h2>

      {/* Video Preview */}
      <div className="video-preview-container">
        {tempVideoUrl ? (
          <video
            className="video-preview"
            src={tempVideoUrl}
            controls
            poster={tempThumbnailUrl || undefined}
          />
        ) : (
          <p className="no-video-text">No video uploaded yet</p>
        )}
      </div>

      {/* Video Upload Component */}
      <VideoUploadEl
        data={{ id: "video1", text: "Section Five Video", urlText: tempVideoUrl }}
        gettingRemoteUrl={(_id, url) => setTempVideoUrl(url)}
      />

      {/* Thumbnail Preview */}
      <h3 style={{ marginTop: "20px" }}>Uploaded Thumbnail: </h3>
      {tempThumbnailUrl ? (
        <img
          src={tempThumbnailUrl}
          alt="Video Thumbnail"
          style={{ width: "200px", height: "auto", marginBottom: "10px", border: "1px solid #ccc", borderRadius: "5px" }}
        />
      ) : (
        <p style={{ color: "gray" }}>No thumbnail uploaded yet</p>
      )}

      {/* Thumbnail Upload Component */}
      <ImageUploadEl
        data={{ id: "thumbnail1", text: "Video Thumbnail", urlText: tempThumbnailUrl }}
          requiredWidth={1920}      // required width
  requiredHeight={850}      // required height
  maxSizeMB={1}
        gettingRemoteUrl={(_id, url) => setTempThumbnailUrl(url)}
      />

      {/* Upload Button */}
      <button
        className="save-button"
        style={{ marginTop: "20px" }}
        onClick={handleSaveAll}
        disabled={isUpdating}
      >
        {isUpdating ? "Uploading..." : "Upload"}
      </button>

      {/* Error Message */}
      {errorMessage && <p className="upload-error-message">{errorMessage}</p>}
    </div>
  );
};

export default SectionFive;
