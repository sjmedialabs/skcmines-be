import './index.css';
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import ImageUploadEl from '../../ImageUpload';
import { v4 as uuidv4 } from 'uuid';
import { useState, useEffect } from 'react';
import Cookies from "js-cookie";
import * as React from 'react';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import axios from "axios";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

interface InputData {
  title: string;
description: string;
  backgroundImage: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

const CSRPageSectionOne: React.FC = () => {
  const [inputData, setInputData] = useState<InputData>({
    title: "",
    
description: "",
    backgroundImage: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [loading, setLoading] = useState(true);
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);

  const imageComponentData = {
    id: uuidv4(),
    text: 'Upload your background image',
  };

  const gettingRemoteUrl = (_id: string, receivedUrl: string) => {
    setInputData(prev => ({ ...prev, backgroundImage: receivedUrl }));
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/csrpage`);
        console.log("Raw API response:", response);

        if (response.status === 200 && response.data?.bannerSection) {
          const sectionData = response.data.bannerSection;
          console.log("Banner Section Data:", sectionData);

          if (sectionData) {
            setInputData({
              title: sectionData.title || "",
              
description: sectionData.
description || "",
              backgroundImage: sectionData.backgroundImage || ""
            });
            setInitialDataLoaded(true);
          }
        }
      } catch (err: any) {
        if (err.response?.status === 401) {
          console.warn("Unauthorized! Please login again.");
        } else {
          console.error("Failed to fetch existing data:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const sendDataHandler = async () => {
    if (!inputData.title.trim() && !inputData.
description.trim() && !inputData.backgroundImage.trim()) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
      return;
    }

    const dataToSend: DataToSend = {
      sectionName: "bannerSection",
      data: {}
    };

    if (inputData.title.trim()) dataToSend.data.title = inputData.title;
    if (inputData.
description.trim()) dataToSend.data.
description = inputData.
description;
    if (inputData.backgroundImage.trim()) dataToSend.data.backgroundImage = inputData.backgroundImage;

    console.log("Payload to send:", dataToSend);

    try {
      const token = Cookies.get("token");

      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/csrpage`,
        dataToSend,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 200) {
        setSuccess(true);
        setError(false);
        setTimeout(() => setSuccess(false), 10000);
      }
    } catch (err: any) {
      console.error("Update failed:", err);
      setError(true);
      setSuccess(false);
      setInputData({ title: "", 
description: "", backgroundImage: "" });
      setTimeout(() => setError(false), 10000);
    }
  };

  if (loading) return <p>Loading existing data...</p>;

  return (
    <>
      <h1 className="home-page-section1-heading">
        CSR Banner
      </h1>

      {showErrorAlert && (
        <Stack sx={{ width: '100%' }} spacing={2}>
          <Alert severity="error">We require at least one field.</Alert>
        </Stack>
      )}

      {success && (
        <Stack sx={{ width: '100%' }} spacing={2}>
          <Alert severity="success">Data updated successfully.</Alert>
        </Stack>
      )}

      {error && (
        <Stack sx={{ width: '100%' }} spacing={2}>
          <Alert severity="error">Failed to update the data. Please try again.</Alert>
        </Stack>
      )}

      {/* Title Input */}
      <div className="mt-4">
        <Label htmlFor="inputTitle">Title</Label>
        <Input
          type="text"
          id="inputTitle"
          placeholder="Enter your home banner title"
          value={inputData.title}
          onChange={(e) => setInputData(prev => ({ ...prev, title: e.target.value }))}
        />
      </div>

      {/* CKEditor for 
description */}
      <div className="mt-4">
        <Label htmlFor="input
description">
description</Label>
        <CKEditor
          editor={ClassicEditor}
          data={inputData.
description}
          onChange={(_event, editor) => {
            const htmlData = editor.getData(); // keep HTML
            console.log(event);
            const plainText = htmlData.replace(/<[^>]*>/g, "").trim(); // count text only

            if (plainText.length <= 200) {
              setInputData(prev => ({ ...prev, 
description: htmlData }));
            } else {
              // prevent extra chars beyond limit
              setInputData(prev => ({ ...prev, 
description: prev.
description }));
            }
          }}
          config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
        />
        <div className="text-sm text-gray-500 mt-1">
          {inputData.
description.replace(/<[^>]*>/g, "").length} / 200 characters limit
        </div>
      </div>

      {/* Image preview */}
      {initialDataLoaded && inputData.backgroundImage && (
        <div className="mt-4">
          <p>Current Background Image:</p>
          <img
            src={inputData.backgroundImage}
            alt="Current Background"
            style={{ maxWidth: '200px', borderRadius: '8px' }}
          />
        </div>
      )}

      {/* Image upload */}
      <ImageUploadEl
        data={{
          id: imageComponentData.id,
          text: imageComponentData.text,
          urlText: inputData.backgroundImage,
        }}
          requiredWidth={1920}      // required width
          requiredHeight={850}      // required height
          maxSizeMB={1}
        gettingRemoteUrl={gettingRemoteUrl}
      />

      {/* Update button */}
      <div className="mt-5">
        <button className="update-button-styling" onClick={sendDataHandler}>
          Update
        </button>
      </div>
    </>
  );
};

export default CSRPageSectionOne;
