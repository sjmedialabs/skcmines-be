import './index.css';
import Label from "../../../../components/form/Label";
import Input from "../../../../components/form/input/InputField";
import ImageUploadEl from '../../../ImageUpload';
import { v4 as uuidv4 } from 'uuid';
import { useState, useEffect } from 'react';

import * as React from 'react';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';

import axios from "axios";
import Cookies from "js-cookie";

// CKEditor
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

interface InputData {
  title: string;
  description: string;
  backgroundImageUrl: string; // used for bannerSection
  image?: string; 
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

interface CommonComponentProps {
  sectionName: string; // prop to know which section we are
  sectionNumber: number;
}

const CommonComponetCodeEl: React.FC<CommonComponentProps> = ({ sectionName, sectionNumber }) => {
  const [inputData, setInputData] = useState<InputData>({
    title: "",
    description: "",
    backgroundImageUrl: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const imageComponentData = {
    id: uuidv4(),
    text: 'Upload your background image',
  };

  // Fetch section data on mount or when sectionName changes
  useEffect(() => {
    fetchSectionData();
  }, [sectionName]);

  const fetchSectionData = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/micapage`);
      if (response.status === 200 && response.data) {
        const sectionData = response.data[sectionName] || {};

        // Handle bannerSection vs other sections
        const imageUrl =
          sectionName === "bannerSection"
            ? sectionData.backgroundImageUrl || ""
            : sectionData.image || "";

        setInputData({
          title: sectionData.title || "",
          description: sectionData.description || "",
          backgroundImageUrl: imageUrl
        });
      }
    } catch (err) {
      console.error(`Failed to fetch ${sectionName} data:`, err);
    }
  };

  const gettingRemoteUrl = (_id: string, recievedUrl: string) => {
    setInputData({ ...inputData, backgroundImageUrl: recievedUrl });
  };

  const sendDataHandel = async () => {
    if (
      inputData.title.trim() === "" &&
      inputData.description.trim() === "" &&
      inputData.backgroundImageUrl.trim() === ""
    ) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
      return;
    }

    const dataTosend: DataToSend = {
      sectionName: sectionName,
      data: {}
    };

    if (inputData.title.trim() !== "") dataTosend.data.title = inputData.title;
    if (inputData.description.trim() !== "") dataTosend.data.description = inputData.description;

    // Use backgroundImageUrl for bannerSection, image for others
    if (inputData.backgroundImageUrl.trim() !== "") {
      if (sectionName === "bannerSection") {
        dataTosend.data.backgroundImageUrl = inputData.backgroundImageUrl;
      } else {
        dataTosend.data.image = inputData.backgroundImageUrl;
      }
    }

    try {
      const token = Cookies.get("token");
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/micapage`,
        dataTosend,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 200) {
        setSuccess(true);
        setError(false);
        setTimeout(() => setSuccess(false), 10000);
      }
    } catch (err) {
      console.error("Update failed:", err);
      setError(true);
      setSuccess(false);
      setTimeout(() => setError(false), 10000);
    }
  };

  const sectionNames: Record<number, string> = {
    1: "Banner",
    2: "About-MICA",
  };

  return (
    <>
      <h1 className='home-page-common-section-heading'>
        MICA - {sectionNames[sectionNumber] || `MICA - ${sectionNumber}`}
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

      <div className='mt-4'>
        <Label htmlFor="inputTitle">Title</Label>
        <Input
          type="text"
          id="inputTitle"
          placeholder="Enter your section title"
          value={inputData.title}
          onChange={(event) =>
            setInputData({ ...inputData, title: event.target.value })
          }
        />
      </div>

      <div className='mt-4'>
        <Label htmlFor="inputDescription">Description (max 380 chars)</Label>
        <CKEditor
          editor={ClassicEditor}
          data={inputData.description}
          onChange={(_event, editor) => {
            const plainText = editor.getData().replace(/<[^>]*>/g, "").trim();
            console.log(event);
            if (plainText.length <= 380) {
              setInputData({ ...inputData, description: editor.getData() });
            }
          }}
          config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
        />
        <p>Characters Limit: {inputData.description.replace(/<[^>]*>/g, "").length}/380</p>
      </div>

      {inputData.backgroundImageUrl && (
        <div className="current-image-preview" style={{ marginTop: '10px' }}>
          <img
            src={inputData.backgroundImageUrl}
            alt="Preview"
            style={{ maxWidth: "300px", borderRadius: "8px" }}
          />
        </div>
      )}

      <ImageUploadEl
        data={{
          id: imageComponentData.id,
          text: imageComponentData.text,
          urlText: inputData.backgroundImageUrl || "",
        }}
          requiredWidth={1920}      // required width
  requiredHeight={850}      // required height
  maxSizeMB={1}
        gettingRemoteUrl={gettingRemoteUrl}
      />

      <div className='mt-5'>
        <button className='update-common-button-styling' onClick={sendDataHandel}>
          Update
        </button>
      </div>
    </>
  );
};

export default CommonComponetCodeEl;
