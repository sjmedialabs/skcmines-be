import './index.css';
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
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
  heading: string;
  description: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

const AboutPageSectionTwo: React.FC = () => {
  const [inputData, setInputData] = useState<InputData>({
    heading: "",
    description: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [loading, setLoading] = useState(true);
  const [, setInitialDataLoaded] = useState(false);

  // Character limit = length of given text (411)
  const maxChars = 400;

  // ===============================
  // FETCH EXISTING DATA FOR SECTION
  // ===============================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/aboutPage`);
        console.log("Raw API response:", response);

        if (response.status === 200 && response.data?.legacySection) {
          const sectionData = response.data.legacySection;

          console.log("Legacy Section Data:", sectionData);

          if (sectionData) {
            setInputData({
              heading: sectionData.heading || "",
              description: sectionData.description || ""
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
    if (!inputData.heading.trim() && !inputData.description.trim()) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
      return;
    }

    const dataToSend: DataToSend = {
      sectionName: "legacySection",
      data: {}
    };

    if (inputData.heading.trim()) dataToSend.data.heading = inputData.heading;
    if (inputData.description.trim()) dataToSend.data.description = inputData.description;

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
      setInputData({ heading: "", description: "" });
      setTimeout(() => setError(false), 10000);
    }
  };

  if (loading) {
    return <p>Loading existing data...</p>;
  }

  // Strip HTML tags before counting characters
  const plainTextLength = inputData.description.replace(/<[^>]*>/g, "").trim().length;

  return (
    <>
      <h1 className='about-page-section2-heading'>
        About Legacy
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

      {/* Heading input */}
      <div className='mt-4'>
        <Label htmlFor="inputHeading">Heading</Label>
        <Input
          type="text"
          id="inputHeading"
          placeholder="Enter your about section heading"
          value={inputData.heading}
          onChange={(e) =>
            setInputData((prev) => ({ ...prev, heading: e.target.value }))
          }
        />
      </div>

      {/* Description with CKEditor */} 
      <div className='mt-4'>
        <Label htmlFor="inputDescription">Description</Label>
        <CKEditor
          editor={ClassicEditor}
          data={inputData.description}
          onChange={(_event, editor) => {
            const data = editor.getData();
            const plainText = data.replace(/<[^>]*>/g, "").trim();
            console.log(event);
            if (plainText.length <= maxChars) {
              setInputData((prev) => ({ ...prev, description: data }));
            }
          }}
          config={{
            toolbar: [
              "bold",
              "italic",
              "underline",
              "link",
              "bulletedList",
              "numberedList",
              "blockQuote"
            ]
          }}
        />
        {/* Character Counter */}
        <p
          style={{
            fontSize: "12px",
            marginTop: "4px",
            color: plainTextLength > maxChars - 20 ? "red" : "#666",
          }}
        >
          Characters Limit{plainTextLength}/{maxChars}
        </p>
      </div>

      <div className='mt-5'>
        <button
          className='update-button-about-section-2-styling'
          onClick={sendDataHandler}
        >
          Update
        </button>
      </div>
    </>
  );
};

export default AboutPageSectionTwo;
