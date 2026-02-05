import './index.css';
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import ImageUploadEl from '../../ImageUpload';
import { v4 as uuidv4 } from 'uuid';
import { useState, useEffect } from 'react';
import * as React from 'react';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import axios from "axios";
import Cookies from "js-cookie";

// CKEditor imports
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

interface InputData {
  title: string;
  discription: string;
  linkText: string;
  backGroundImageUrl: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

interface CommonComponentProps {
  sectionName: string;
  sectionNumber: number;
}

const CommonComponetCodeEl: React.FC<CommonComponentProps> = ({ sectionName, sectionNumber }) => {
  const [inputData, setInputData] = useState<InputData>({
    title: "",
    discription: "",
    linkText: "",
    backGroundImageUrl: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [loading, setLoading] = useState(true);

  const imageComponentData = {
    id: uuidv4(),
    text: 'Upload your background image',
  };

  const gettingRemoteUrl = (_id: string, recievedUrl: string) => {
    setInputData((prev) => ({ ...prev, backGroundImageUrl: recievedUrl }));
  };

  // -------- Fetch Existing Data --------
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/homepage`);
        console.log("Raw API response:", response.data);

        if (response.status === 200 && response.data) {
          const sectionData = response.data[sectionName]; // sectionName as key
          console.log(`Fetched data for ${sectionName}:`, sectionData);

          if (sectionData) {
            setInputData({
              title: sectionData.title || "",
              discription: sectionData.discription || "",
              linkText: sectionData.linkText || "",
              backGroundImageUrl: sectionData.backGroundImageUrl || ""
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
      inputData.discription.trim() === "" &&
      inputData.linkText.trim() === "" &&
      inputData.backGroundImageUrl.trim() === ""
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
    if (inputData.discription.trim() !== "") dataTosend.data.discription = inputData.discription;
    if (inputData.linkText.trim() !== "") dataTosend.data.linkText = inputData.linkText;
    if (inputData.backGroundImageUrl.trim() !== "") dataTosend.data.backGroundImageUrl = inputData.backGroundImageUrl;

    console.log("Payload to send:", dataTosend);

    try {
      const token = Cookies.get("token");

      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/homepage`,
        dataTosend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
    3: "MICA",
    4: "Quartz",
    5: "Feldspar",
    6: "Clay(R & D)",
  };

  return (
    <>
      <h1 className='home-page-common-section-heading'>
        Home-{sectionNames[sectionNumber] || `Home-${sectionNumber}`}
      </h1>

      {loading && <p>Loading existing data...</p>}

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

      {/* Title field */}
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
      <div className="mt-4">
        <Label htmlFor="inputDiscription">Description</Label>
        <CKEditor
          editor={ClassicEditor}
          data={inputData.discription}
          onChange={(_event, editor) => {
            console.log("CKEditor Event:", event);
            const data = editor.getData();
            const plainText = data.replace(/<[^>]*>/g, "").trim();
            if (plainText.length <= 250) {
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
        <p
          style={{
            fontSize: "12px",
            marginTop: "4px",
            color:
              inputData.discription.replace(/<[^>]*>/g, "").trim().length > 240
                ? "red"
                : "#666",
          }}
        >
          Characters Limit: {inputData.discription.replace(/<[^>]*>/g, "").trim().length}/250
        </p>
      </div>

      {/* Link Text field */}
      <div className='mt-4'>
        <Label htmlFor="inputLinkText">Link Text</Label>
        <Input
          type="text"
          id="inputLinkText"
          placeholder="Enter your section link text"
          value={inputData.linkText}
          onChange={(event) =>
            setInputData({ ...inputData, linkText: event.target.value })
          }
        />
      </div>

      {/* Image preview */}
      {inputData.backGroundImageUrl && (
        <div className="mt-4">
          <p>Current Background Image:</p>
          <img
            src={inputData.backGroundImageUrl}
            alt="Background Preview"
            style={{ maxWidth: "200px", borderRadius: "8px" }}
          />
        </div>
      )}

      {/* Background image uploader */}
      <ImageUploadEl
        data={{
          id: imageComponentData.id,
          text: imageComponentData.text,
          urlText: inputData.backGroundImageUrl,
        }}
          requiredWidth={1920}      // required width
  requiredHeight={660}      // required height
  maxSizeMB={1}
        gettingRemoteUrl={gettingRemoteUrl}
      />

      {/* Update button */}
      <div className='mt-5'>
        <button className='update-common-button-styling' onClick={sendDataHandel}>
          Update
        </button>
      </div>
    </>
  );
};

export default CommonComponetCodeEl;
