import './index.css';
import { LuUpload } from "react-icons/lu";
import React, { useState, ChangeEvent } from 'react';
import CircularProgress from '@mui/material/CircularProgress';

type ImageUploadElProps = {
  data: {
    id: string;
    text: string;
    urlText: string;
  };
  requiredWidth: number;   // Minimum image width
  requiredHeight: number;  // Minimum image height
  maxSizeMB?: number;      // Maximum file size in MB
  gettingRemoteUrl: (id: string, url: string) => void;
};

const ImageUploadEl: React.FC<ImageUploadElProps> = ({
  data,
  requiredWidth,
  requiredHeight,
  maxSizeMB = 1, // default 1MB
  gettingRemoteUrl
}) => {
  const { id, text, urlText } = data;
  const [loading, setLoading] = useState<boolean>(false);

  const handleClick = () => {
    const inputElement = document.getElementById(id) as HTMLInputElement | null;
    inputElement?.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Only image files are allowed.');
      return;
    }

    // Check file size
    const maxSizeInBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      alert(`File size exceeds ${maxSizeMB}MB. Please choose a smaller image.`);
      return;
    }

    // Check image dimensions
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = async () => {
      if (img.width < requiredWidth || img.height < requiredHeight) {
        alert(`Image must be at least ${requiredWidth}x${requiredHeight}px. Your image is ${img.width}x${img.height}px`);
        return;
      }

      // Upload if valid
      setLoading(true);
      const formData = new FormData();
      formData.append('image', file);

      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/upload/image`, {
          method: 'POST',
          body: formData,
        });

        if (!res.ok) throw new Error(`Failed to upload. Status: ${res.status}`);

        const result = await res.json();
        console.log('Upload result:', result);
        if (!result.imageUrl) throw new Error('No imageUrl found in response');

        // Pass URL to parent
        gettingRemoteUrl(id, result.imageUrl);
      } catch (err) {
        alert(`Upload failed. Error: ${err}`);
      } finally {
        setLoading(false);
      }
    };
  };

  return (
    <>
      <p style={{ color: "#555", fontSize: "13px", marginBottom: "5px" }}>
        Minimum size: {requiredWidth}x{requiredHeight}px, Max file size: {maxSizeMB}MB
      </p>

      <div className='input-file-container' onClick={handleClick}>
        <input
          type="file"
          id={id}
          hidden
          accept="image/*"
          onChange={handleFileChange}
        />
        <div>
          <LuUpload size={30} color='gray' style={{ marginBottom: '0px' }} />
          <p className='input-field-text-styling'>Upload your {text}</p>
        </div>
      </div>

      {!loading ? (
        urlText ? (
          <p style={{ color: 'black', marginTop: '10px', wordBreak: 'break-all' }}>
            Uploaded Image: <a href={urlText} target="_blank" rel="noopener noreferrer">{urlText}</a>
          </p>
        ) : (
          <p style={{ color: 'gray', marginTop: '10px' }}>No image uploaded yet.</p>
        )
      ) : (
        <CircularProgress color="inherit" size={20} style={{ marginTop: '5px' }} />
      )}
    </>
  );
};

export default ImageUploadEl;
