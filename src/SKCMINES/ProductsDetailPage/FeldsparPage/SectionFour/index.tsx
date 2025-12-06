import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import VideoUploadEl from "../../../VideoUpoad";
import ImageUploadEl from "../../../ImageUpload";
import "./index.css";

const FeldsparSectionFour: React.FC = () => {
  const indexNumber = 1;
  const [, setVideoUrl] = useState<string>("");
  const [, setVideoThumbnail] = useState<string>("");
  const [tempVideoUrl, setTempVideoUrl] = useState<string>("");
  const [tempVideoThumbnail, setTempVideoThumbnail] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Fetch existing data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/quartzpage/${indexNumber}`);

        const section = res.data.sectionThree || {};
        setVideoUrl(section.videoUrl || "");
        setVideoThumbnail(section.videoThumbnail || "");
        setTempVideoUrl(section.videoUrl || "");
        setTempVideoThumbnail(section.videoThumbnail || "");
      } catch (error) {
        console.error("Error fetching video:", error);
      }
    };
    fetchData();
  }, []);

  // Save both video and thumbnail
  const handleSaveAll = async () => {
    if (!tempVideoUrl && !tempVideoThumbnail) {
      alert("Please upload at least one video or thumbnail.");
      return;
    }

    setIsUpdating(true);
    setErrorMessage("");

    try {
      const token = Cookies.get("token");
      if (!token) throw new Error("User not authenticated");

     const res = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/quartzpage/${indexNumber}`,
        { sectionName: "sectionThree", data: { videoUrl: tempVideoUrl, videoThumbnail: tempVideoThumbnail } },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Update response:", res.data);
      setVideoUrl(tempVideoUrl);
      setVideoThumbnail(tempVideoThumbnail);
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
      <h2 className="section-five-heading">Feldspar Page - Video Section</h2>

      {/* Video Preview */}
      <div className="video-preview-container">
        {tempVideoUrl ? (
          <video
            className="video-preview"
            src={tempVideoUrl}
            controls
            poster={tempVideoThumbnail || undefined}
          />
        ) : (
          <p className="no-video-text">No video uploaded yet</p>
        )}
      </div>

      {/* Video Upload Component */}
      <VideoUploadEl
        data={{ id: "video1", text: "Section Four Video", urlText: tempVideoUrl }}
        gettingRemoteUrl={(_id, url) => setTempVideoUrl(url)}
      />

      {/* Thumbnail Preview */}
      <h3 style={{ marginTop: "20px" }}>Uploaded Thumbnail: </h3>
      {tempVideoThumbnail ? (
        <img
          src={tempVideoThumbnail}
          alt="Video Thumbnail"
          style={{ width: "200px", height: "auto", marginBottom: "10px", border: "1px solid #ccc", borderRadius: "5px" }}
        />
      ) : (
        <p style={{ color: "gray" }}>No thumbnail uploaded yet</p>
      )}

      {/* Thumbnail Upload Component */}
      <ImageUploadEl
        data={{ id: "thumbnail1", text: "Video Thumbnail", urlText: tempVideoThumbnail }}
          requiredWidth={1920}      // required width
  requiredHeight={850}      // required height
  maxSizeMB={1}
        gettingRemoteUrl={(_id, url) => setTempVideoThumbnail(url)}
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

export default FeldsparSectionFour;
