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
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

interface InputData {
  heading: string;
  description: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

const CSRPageSectionTwo: React.FC = () => {
  const [inputData, setInputData] = useState<InputData>({
    heading: "",
    description: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [loading, setLoading] = useState(true);
  const [, setInitialDataLoaded] = useState(false);

  // ===============================
  // FETCH EXISTING DATA FOR SECTION
  // ===============================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/csrpage`);
        console.log("Raw API response:", response);

        if (response.status === 200 && response.data?.sectionOne) {
          const sectionData = response.data.sectionOne;

          console.log("Section One Data:", sectionData);

          if (sectionData) {
            setInputData({
              heading: sectionData.title || "",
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
      sectionName: "sectionOne",
      data: {}
    };

    if (inputData.heading.trim()) dataToSend.data.heading = inputData.heading;
    if (inputData.description.trim()) dataToSend.data.description = inputData.description;

    console.log("Payload to send:", dataToSend);

    try {
      const token = Cookies.get("token");
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/csrpage`,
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

  return (
    <>
      <h1 className='about-page-section2-heading'>CSR Vision</h1>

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

      <div className='mt-4'>
        <Label>Description (max 210 chars)</Label>
        <CKEditor
          editor={ClassicEditor}
          data={inputData.description}
          onChange={(_event, editor) => {
            const htmlData = editor.getData(); // keep HTML for DB
            console.log(event);
            const plainText = htmlData.replace(/<[^>]*>/g, "").trim(); // count chars only

            if (plainText.length <= 210) {
              setInputData((prev) => ({ ...prev, description: htmlData }));
            } else {
              // Prevent extra characters beyond limit
              setInputData((prev) => ({ ...prev, description: prev.description }));
            }
          }}
          config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
        />
        <p style={{ fontSize: "12px", marginTop: "4px" }}>
          Characters limit: {inputData.description.replace(/<[^>]*>/g, "").length}/210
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

export default CSRPageSectionTwo;
