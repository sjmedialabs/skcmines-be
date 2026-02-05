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

// CKEditor
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

interface InputData {
  image: string;
  title: string;
  description: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

interface CommonComponentProps {
  sectionName: string; 
  sectionNumber: number;
}

const AboutPageCommonCode: React.FC<CommonComponentProps> = ({ sectionName, sectionNumber }) => {
  const [inputData, setInputData] = useState<InputData>({
    image: "",
    title: "",
    description: "",
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [loading, setLoading] = useState(true);

  const imageComponentData = {
    id: uuidv4(),
    text: 'Upload your image',
  };

  const gettingRemoteUrl = (_id: string, receivedUrl: string) => {
    setInputData((prev) => ({ ...prev, image: receivedUrl }));
  };

  // -------- Fetch Existing Data --------
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/aboutPage`);
        if (response.status === 200 && response.data) {
          const sectionData = response.data[sectionName];
          if (sectionData) {
            setInputData({
              title: sectionData.title || "",
              description: sectionData.description || "",
              image: sectionData.backGroundImageUrl || sectionData.image || ""
            });
          }
        }
      } catch (err) {
        console.error(`Failed to fetch data for ${sectionName}:`, err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [sectionName]);

  // -------- Send Updated Data --------
  const sendDataHandel = async () => {
    if (
      inputData.title.trim() === "" &&
      inputData.description.trim() === "" &&
      inputData.image.trim() === ""
    ) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
      return;
    }

    const dataTosend: DataToSend = {
      sectionName,
      data: {}
    };

    if (inputData.title.trim() !== "") dataTosend.data.title = inputData.title;
    if (inputData.description.trim() !== "") dataTosend.data.description = inputData.description;
    if (inputData.image.trim() !== "") dataTosend.data.image = inputData.image;

    try {
      const token = Cookies.get("token");
      const response = await axios.patch(`${import.meta.env.VITE_API_BASE_URL}/aboutPage`, dataTosend, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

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
    4: "Journy",
    5: "Reform Era",
    7: "Mission",
  };

  return (
    <>
      <h1 className='about-page-common-section-heading'>
        About {sectionNames[sectionNumber] || `About ${sectionNumber}`}
      </h1>

      {loading && <p>Loading section data...</p>}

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

      {/* Title */}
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
            if (plainText.length <= 400) {
              setInputData({ ...inputData, description: data });
            }
          }}
          config={{
            toolbar: ["bold", "italic", "underline", "link", "bulletedList", "numberedList"],
          }}
        />
        <p
          style={{
            fontSize: "12px",
            marginTop: "4px",
            color: inputData.description.replace(/<[^>]*>/g, "").trim().length > 400 ? "red" : "#666",
          }}
        >
          Characters Limit: {inputData.description.replace(/<[^>]*>/g, "").trim().length}/400
        </p>
      </div>

      {/* Image preview */}
      {inputData.image && (
        <div className="mt-2">
          <Label>Current Image Preview</Label>
          <img
            src={inputData.image}
            alt="Current section"
            style={{ maxWidth: "300px", maxHeight: "200px", borderRadius: "8px", marginTop: "5px" }}
          />
        </div>
      )}

      {/* Image Upload */}
      <ImageUploadEl
        data={{
          id: imageComponentData.id,
          text: imageComponentData.text,
          urlText: inputData.image,
        }}
          requiredWidth={500}      // required width
          requiredHeight={500}      // required height
          maxSizeMB={1}
        gettingRemoteUrl={gettingRemoteUrl}
      />

      <div className='mt-5'>
        <button className='update-about-page-common-button-styling' onClick={sendDataHandel}>
          Update
        </button>
      </div>
    </>
  );
};

export default AboutPageCommonCode;
