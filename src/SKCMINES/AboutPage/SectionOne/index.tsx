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

// CKEditor imports
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

interface InputData {
  title: string;
  description: string;
  backgroundImage: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

const AboutPageSectionOne: React.FC = () => {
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

  // ===============================
  // FETCH DATA AND PREFILL SECTION
  // ===============================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/aboutPage`);
        console.log("Raw API response:", response);

        if (response.status === 200 && response.data?.heroSection) {
          const sectionData = response.data.heroSection;
          console.log("Hero Section Data:", sectionData);

          if (sectionData) {
            setInputData({
              title: sectionData.title || "",
              description: sectionData.description || "",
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

  // ===============================
  // SEND DATA (PATCH)
  // ===============================
  const sendDataHandler = async () => {
    if (
      !inputData.title.trim() &&
      !inputData.description.trim() &&
      !inputData.backgroundImage.trim()
    ) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
      return;
    }

    const dataToSend: DataToSend = {
      sectionName: "heroSection",
      data: {}
    };

    if (inputData.title.trim()) dataToSend.data.title = inputData.title;
    if (inputData.description.trim()) dataToSend.data.description = inputData.description;
    if (inputData.backgroundImage.trim()) dataToSend.data.backgroundImage = inputData.backgroundImage;

    console.log("Payload to send:", dataToSend);

    try {
      const token = Cookies.get("token");

      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/aboutPage`,
        dataToSend,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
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
      setInputData({ title: "", description: "", backgroundImage: "" });
      setTimeout(() => setError(false), 10000);
    }
  };

  if (loading) {
    return <p>Loading existing data...</p>;
  }

  // Character count helper
  const plainTextLength = inputData.description.replace(/<[^>]*>/g, "").trim().length;

  return (
    <>
      <h1 className='about-page-section1-heading'>
        About Banner
      </h1>

      {showErrorAlert && (
        <Stack sx={{ width:'100%' }} spacing={2}>
          <Alert severity="error">We require at least one field.</Alert>
        </Stack>
      )}

      {success && (
        <Stack sx={{ width:'100%' }} spacing={2}>
          <Alert severity="success">Data updated successfully.</Alert>
        </Stack>
      )}

      {error && (
        <Stack sx={{ width:'100%' }} spacing={2}>
          <Alert severity="error">Failed to update the data. Please try again.</Alert>
        </Stack>
      )}

      <div className='mt-4'>
        <Label htmlFor="inputTitle">Title</Label>
        <Input
          type="text"
          id="inputTitle"
          placeholder="Enter your about section title"
          value={inputData.title}
          onChange={(e) => setInputData(prev => ({ ...prev, title: e.target.value }))}
        />
      </div>

      {/* Description with CKEditor (250 char limit) */}
      <div className='mt-4'>
        <Label htmlFor="inputDescription">Description</Label>
        <CKEditor
          editor={ClassicEditor}
          data={inputData.description}
          onChange={(_event, editor) => {
            const data = editor.getData();
            const plainText = data.replace(/<[^>]*>/g, "").trim();
            console.log(event);
            if (plainText.length <= 280) {
              setInputData(prev => ({ ...prev, description: data }));
            }
          }}
          config={{
            toolbar: [
              'bold',
              'italic',
              'underline',
              'link',
              'bulletedList',
              'numberedList',
              'blockQuote'
            ]
          }}
        />

        {/* Character counter */}
        <p
          style={{
            fontSize: "12px",
            marginTop: "4px",
            color: plainTextLength > 270 ? "red" : "#666",
          }}
        >
          Characters Limit: {plainTextLength}/280
        </p>
      </div>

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

        <ImageUploadEl
          data={{
            id: imageComponentData.id,
            text: imageComponentData.text,
            urlText: inputData.backgroundImage,
          }}
          requiredWidth={1920}      // required width
          requiredHeight={850}      // required height
          maxSizeMB={1}             // max size in MB
          gettingRemoteUrl={gettingRemoteUrl}
        />

      <div className='mt-5'>
        <button className='update-button-about-section-1-styling' onClick={sendDataHandler}>
          Update
        </button>
      </div>
    </>
  );
};

export default AboutPageSectionOne;
