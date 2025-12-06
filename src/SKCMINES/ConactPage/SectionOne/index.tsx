import './index.css';
import ImageUploadEl from '../../ImageUpload';
import { v4 as uuidv4 } from 'uuid';
import { useState, useEffect } from 'react';
import Cookies from "js-cookie";
import * as React from 'react';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import axios from "axios";

interface InputData {
  backgroundImage: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

const ContactPageSectionOne: React.FC = () => {
  const [inputData, setInputData] = useState<InputData>({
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
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/contactuspage`);
        console.log("Raw API response:", response);

        if (response.status === 200 && response.data?.bannerSection) {
          const sectionData = response.data.bannerSection;
          console.log("Banner Section Data:", sectionData);

          if (sectionData) {
            setInputData({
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
      !inputData.backgroundImage.trim()
    ) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
      return;
    }

    const dataToSend: DataToSend = {
      sectionName: "bannerSection",
      data: {}
    };
    if (inputData.backgroundImage.trim()) dataToSend.data.backgroundImage = inputData.backgroundImage;

    console.log("Payload to send:", dataToSend);

    try {
      const token = Cookies.get("token");

      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/contactuspage`,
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
      setInputData({ backgroundImage: "" });
      setTimeout(() => setError(false), 10000);
    }
  };

  if (loading) {
    return <p>Loading existing data...</p>;
  }

  return (
    <>
      <h1 className='about-page-section1-heading'>
       Cantact Banner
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
              maxSizeMB={1}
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

export default ContactPageSectionOne;
