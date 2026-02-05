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

import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

interface InputData {
  title: string;
  description: string;
  backgroundImageUrl?: string;
  imageUrl?: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

interface CommonComponentProps {
  sectionName: string;
  sectionNumber: number;
  indexNumber: number;
}

const imageFieldMapping: Record<string, keyof InputData> = {
  bannerSection: 'backgroundImageUrl',
  sectionOne: 'imageUrl',
};

const CommonComponetCodeEl: React.FC<CommonComponentProps> = ({ sectionName, sectionNumber, indexNumber }) => {
  const [inputData, setInputData] = useState<InputData>({
    title: "",
    description: "",
    backgroundImageUrl: "",
    imageUrl: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const imageComponentData = {
    id: uuidv4(),
    text: 'Upload your image',
  };

  const imageFieldKey = imageFieldMapping[sectionName] || 'backgroundImageUrl';

  useEffect(() => {
    fetchSectionData();
  }, [sectionName]);

  const fetchSectionData = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/quartzpage/${indexNumber}`
      );
      if (response.status === 200 && response.data) {
        const sectionData = response.data[sectionName] || {};
        setInputData(prev => ({
          ...prev,
          title: sectionData.title || "",
          description: sectionData.description || "",
          [imageFieldKey]: sectionData[imageFieldKey] || ""
        }));
      }
    } catch (err) {
      console.error(`Failed to fetch ${sectionName} data:`, err);
    }
  };

  const gettingRemoteUrl = (_id: string, receivedUrl: string) => {
    setInputData(prev => ({ ...prev, [imageFieldKey]: receivedUrl }));
  };

  const sendDataHandel = async () => {
    if (
      inputData.title.trim() === "" &&
      inputData.description.trim() === "" &&
      (!inputData[imageFieldKey] || inputData[imageFieldKey]?.trim() === "")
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
    if (inputData[imageFieldKey]?.trim() !== "") dataTosend.data[imageFieldKey] = inputData[imageFieldKey];

    try {
      const token = Cookies.get("token");
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/quartzpage/${indexNumber}`,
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
    2: "About-Quartz",
  };

  return (
    <>
      <h1 className='home-page-common-section-heading'>
        Quartz {sectionNames[sectionNumber]}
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
        <Label htmlFor="inputDescription">Description</Label>
        <CKEditor
          editor={ClassicEditor}
          data={inputData.description}
    onChange={(_event, editor) => {
      console.log("CKEditor event:", event);
      const data = editor.getData(); // keep HTML
      const plainText = data.replace(/<[^>]*>/g, "").trim();
      if (plainText.length <= 380) {
        setInputData(prev => ({ ...prev, description: data }));
      }
    }}
          config={{
            toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"]
          }}
        />
        <small>Characters Limit:{inputData.description.length}/380</small>
      </div>

      <ImageUploadEl
        data={{
          id: imageComponentData.id,
          text: imageComponentData.text,
          urlText: inputData[imageFieldKey] || "",
        }}
          requiredWidth={1920}      // required width
  requiredHeight={850}      // required height
  maxSizeMB={1}
        gettingRemoteUrl={gettingRemoteUrl}
      />

      {/* Image Preview */}
      {inputData[imageFieldKey] && (
        <div className="mt-2">
          <img
            src={inputData[imageFieldKey]}
            alt="Preview"
            style={{ maxWidth: '300px', borderRadius: '8px' }}
          />
        </div>
      )}

      <div className='mt-5'>
        <button className='update-common-button-styling' onClick={sendDataHandel}>
          Update
        </button>
      </div>
    </>
  );
};

export default CommonComponetCodeEl;
