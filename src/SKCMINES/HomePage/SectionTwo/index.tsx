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
  title: string;
  discription: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

const HomePageSectionTwo: React.FC = () => {
  const [inputData, setInputData] = useState<InputData>({
    title: "",
    discription: "",
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [loading, setLoading] = useState(true);
  const [, setInitialDataLoaded] = useState(false);

  // ===============================
  // FETCH EXISTING DATA (GET API)
  // ===============================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/homepage`);
        console.log("Raw API response (sectionTwo):", response);

        if (response.status === 200) {
          const sectionsData = response.data?.data || response.data;
          const sectionData = sectionsData.sectionOne; // ✅ adjust backend field name if needed

          console.log("Section Two Data:", sectionData);

          if (sectionData) {
            setInputData({
              title: sectionData.title || "",
              discription: sectionData.discription || ""
            });
            setInitialDataLoaded(true);
          }
        }
      } catch (err: any) {
        console.error("Failed to fetch existing data for section two:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ===============================
  // SEND DATA (PATCH)
  // ===============================
  const sendDataHandel = async () => {
    if (!inputData.title.trim() && !inputData.discription.trim()) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
      return;
    }

    const dataTosend: DataToSend = {
      sectionName: "sectionOne", // ✅ adjust to match backend
      data: {}
    };

    if (inputData.title.trim()) {
      dataTosend.data.title = inputData.title;
    }

    if (inputData.discription.trim()) {
      dataTosend.data.discription = inputData.discription;
    }

    console.log("Payload to send (section two):", dataTosend);

    try {
      const token = Cookies.get("token");

      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/homepage`,
        dataTosend,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 200) {
        setSuccess(true);
        setError(false);
        setTimeout(() => setSuccess(false), 10000);
      }
    } catch (err) {
      console.error("Update failed for section two:", err);
      setError(true);
      setSuccess(false);
      setInputData({ title: "", discription: "" });
      setTimeout(() => setError(false), 10000);
    }
  };

  if (loading) {
    return <p>Loading existing data for Section 2...</p>;
  }

  return (
    <>
      <h1 className='home-page-section2-heading'>Home-Legacy</h1>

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

      {/* Title input */}
      <div className='mt-4'>
        <Label htmlFor="inputTitle">Title</Label>
        <Input
          type="text"
          id="inputTitle"
          placeholder="Enter your section 2 title"
          value={inputData.title}
          onChange={(event) =>
            setInputData({ ...inputData, title: event.target.value })
          }
        />
      </div>

    <div className="mt-4">
  <Label htmlFor="inputDiscription">Description</Label>
  <CKEditor
    editor={ClassicEditor}
    data={inputData.discription}
    onChange={(_event, editor) => {
      const data = editor.getData();
      console.log({ event, editor, data });

      // Strip HTML tags to count only text
      const plainText = data.replace(/<[^>]*>/g, "").trim();

      if (plainText.length <= 270) {
        setInputData({ ...inputData, discription: data });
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
        "blockQuote",
      ],
    }}
  />

  {/* Character counter */}
  <p style={{ fontSize: "12px", marginTop: "4px", color: "#666" }}>
    Characters Limit: {inputData.discription.replace(/<[^>]*>/g, "").trim().length}/270
  </p>
</div>

      {/* Submit button */}
      <div className='mt-5'>
        <button className='update-button-styling-section2' onClick={sendDataHandel}>
          Update
        </button>
      </div>
    </>
  );
};

export default HomePageSectionTwo;
