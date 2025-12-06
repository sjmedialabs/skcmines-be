import './index.css';
import { LuUpload } from "react-icons/lu";
import React, { useState, ChangeEvent } from 'react';
import CircularProgress from '@mui/material/CircularProgress';

type VideoUploadElProps = {
  data: {
    id: string;
    text: string;
    urlText: string;
  };
  gettingRemoteUrl: (id: string, url: string) => void;
};

const VideoUploadEl: React.FC<VideoUploadElProps> = ({ data, gettingRemoteUrl }) => {
  const { id, text, urlText } = data;
  const [loading, setLoading] = useState<boolean>(false);

  const handleClick = () => {
    const inputElement = document.getElementById(id) as HTMLInputElement | null;
    inputElement?.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      alert('Invalid file type. Please upload a valid video file (MP4, MOV, AVI, etc.).');
      return;
    }

    // Validate file size (max 20MB)
    const maxSizeInMB = 30;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      alert(`File size exceeds ${maxSizeInMB}MB. Please choose a smaller video.`);
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('video', file); // Must match your multer field name

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/upload/video`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Failed to upload video. Status: ${res.status}`);
      }

      const result = await res.json();
      if (!result.videoUrl) {
        throw new Error('Invalid response from server. No videoUrl found.');
      }

      console.log('Video URL:', result.videoUrl);

      gettingRemoteUrl(id, result.videoUrl);
    } catch (err) {
      alert(`Upload failed. Please try again with a smaller video. Error: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <p style={{ color: "#555", fontSize: "13px", marginBottom: "5px" }}>
        Maximum video size: 20MB
      </p>

      <div className='input-file-container' onClick={handleClick}>
        <input
          type="file"
          id={id}
          hidden
          accept="video/*"
          onChange={handleFileChange}
        />
        <div>
          <LuUpload size={30} color='gray' />
          <p className='input-field-text-styling'>Upload your {text}</p>
        </div>
      </div>

      {!loading ? (
        urlText ? (
          <div style={{ marginTop: '10px' }}>
            <p style={{ color: 'black', marginBottom: '5px' }}>Uploaded Video:</p>
            <video
              src={urlText}
              controls
              style={{ maxWidth: '300px', borderRadius: '8px' }}
            />
          </div>
        ) : (
          <p style={{ color: 'gray', marginTop: '10px' }}>No video uploaded yet.</p>
        )
      ) : (
        <CircularProgress color="inherit" size={20} style={{ marginTop: '5px' }} />
      )}
    </>
  );
};

export default VideoUploadEl;
