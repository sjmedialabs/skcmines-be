import './index.css';
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import ImageUploadEl from '../../ImageUpload';
import { v4 as uuidv4 } from 'uuid';
import { useState, useEffect } from 'react';
import * as React from 'react';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import axios from "axios";
import Cookies from "js-cookie";

// CKEditor
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

interface InputData {
  title: string;
  subTitle: string;
  backgroundImage: string;
}

interface DataToSend {
  sectionName: string;
  data: Partial<InputData>;
}

const ProductsPageSectionOne: React.FC = () => {
  const [inputData, setInputData] = useState<InputData>({
    title: "",
    subTitle: "",
    backgroundImage: ""
  });

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const imageComponentData = {
    id: uuidv4(),
    text: 'Upload your background image',
  };

  // Fetch existing section data (GET)
  const fetchData = async () => {
    setLoading(true);
    try {
      const token = Cookies.get("token");
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/productspage`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data && response.data.bannerSection) {
        const { title, subTitle, backgroundImage } = response.data.bannerSection;
        setInputData({
          title: title || "",
          subTitle: subTitle || "",
          backgroundImage: backgroundImage || "",
        });
      }
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const gettingRemoteUrl = (_id: string, receivedUrl: string) => {
    setInputData({ ...inputData, backgroundImage: receivedUrl });
  };

  const sendDataHandel = async () => {
    if (
      inputData.title.trim() === "" &&
      inputData.subTitle.trim() === "" &&
      inputData.backgroundImage.trim() === ""
    ) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
      return;
    }

    const dataTosend: DataToSend = {
      sectionName: "bannerSection",
      data: {}
    };

    if (inputData.title.trim() !== "") dataTosend.data.title = inputData.title;
    if (inputData.subTitle.trim() !== "") dataTosend.data.subTitle = inputData.subTitle;
    if (inputData.backgroundImage.trim() !== "") dataTosend.data.backgroundImage = inputData.backgroundImage;

    try {
      const token = Cookies.get("token");
      const response = await axios.patch(`${import.meta.env.VITE_API_BASE_URL}/productspage`, dataTosend, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 200) {
        setSuccess(true);
        setError(false);
        setTimeout(() => setSuccess(false), 10000);
        fetchData(); // Refresh data after update
      }
    } catch (err) {
      console.error("Update failed:", err);
      setError(true);
      setSuccess(false);
      setTimeout(() => setError(false), 10000);
    }
  };

  return (
    <>
      <h1 className='products-page-section-one-heading'>
        Products Banner
      </h1>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>
      )}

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
          <Alert severity="error">Failed to fetch/update the data. Please try again.</Alert>
        </Stack>
      )}

      {!loading && (
        <>
          {/* Title */}
          <div className='mt-4'>
            <Label htmlFor="inputTitle">Title</Label>
            <Input
              type="text"
              id="inputTitle"
              placeholder="Enter your product banner title"
              value={inputData.title}
              onChange={(event) => setInputData({ ...inputData, title: event.target.value })}
            />
          </div>

          {/* SubTitle with CKEditor */}
          <div className='mt-4'>
            <Label htmlFor="inputSubTitle">SubTitle</Label>
            <CKEditor
              editor={ClassicEditor}
              data={inputData.subTitle}
              onChange={(_event, editor) => {
                const data = editor.getData();
                const plainText = data.replace(/<[^>]*>/g, "").trim();
                console.log(event)
                if (plainText.length <= 200) {
                  setInputData({ ...inputData, subTitle: data });
                }
              }}
              config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
            />
            <p style={{ fontSize: '12px', color: inputData.subTitle.replace(/<[^>]*>/g, "").trim().length > 180 ? 'red' : '#666' }}>
             Characters Limit: {inputData.subTitle.replace(/<[^>]*>/g, "").trim().length}/200
            </p>
          </div>

          {/* Current Image Preview */}
          {inputData.backgroundImage && (
            <div className="current-image-preview">
              <img
                src={inputData.backgroundImage}
                alt="Current Background"
                style={{ maxWidth: "300px", marginTop: "10px", borderRadius: "8px" }}
              />
            </div>
          )}

          {/* Image Upload */}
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
            <button className='product-page-update-button-styling' onClick={sendDataHandel}>
              Update
            </button>
          </div>
        </>
      )}
    </>
  );
};

export default ProductsPageSectionOne;
