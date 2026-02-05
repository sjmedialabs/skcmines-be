//import React from 'react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import * as React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import './index.css';
import serverErrorPic from "../../../assets/serverErrorPic.png";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import { v4 as uuidv4 } from 'uuid';
import ImageUploadEl from '../../ImageUpload';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Cookies from "js-cookie";

// ✅ CKEditor Imports
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

interface Highlight {
  _id?: string;
  heading: string;
  description: string;
}

interface AboutFounderSection {
  title: string;
  subTitle: string;
  image: string;
  highlights: Highlight[];
}

const AboutPageSectionThree: React.FC = () => {
  const [aboutFounderSection, setAboutFounderSection] = useState<AboutFounderSection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [failed, setfailed] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(false);
    try {
      const token = Cookies.get("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/aboutPage`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setAboutFounderSection(response.data.aboutFounderSection);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const updateHandel = async () => {
    console.log(aboutFounderSection);
    const dataToSend = {
      sectionName: "aboutFounderSection",
      data: aboutFounderSection,
    };
    if (
      aboutFounderSection?.title !== "" &&
      aboutFounderSection?.subTitle !== "" &&
      aboutFounderSection?.image !== "" &&
      aboutFounderSection?.highlights?.length !== undefined
    ) {
      try {
        const token = Cookies.get("token");
        const response = await axios.patch(
          `${import.meta.env.VITE_API_BASE_URL}/aboutPage`,
          dataToSend,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        console.log(response.data);
        setSuccess(true);
        await fetchData(); // Refresh the data after successful update
        setTimeout(() => setSuccess(false), 5000);
      } catch (error) {
        console.error("Error updating data:", error);
        setfailed(true);
        setTimeout(() => setfailed(false), 5000);
      }
    } else {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 10000);
    }
  };

  const imageComponentData = { id: uuidv4(), text: "Upload your background image" };

  const gettingRemoteUrl = (_id: string, recievedUrl: string) => {
    if (aboutFounderSection) {
      setAboutFounderSection({
        ...aboutFounderSection,
        image: recievedUrl,
        title: aboutFounderSection.title,
        subTitle: aboutFounderSection.subTitle,
        highlights: aboutFounderSection.highlights,
      });
    }
  };

  return (
    <>
      {showErrorAlert && (
        <Stack sx={{ width: "100%" }} spacing={2}>
          <Alert severity="error">We require at least one field.</Alert>
        </Stack>
      )}

      {success && (
        <Stack sx={{ width: "100%" }} spacing={2}>
          <Alert severity="success">Data updated successfully.</Alert>
        </Stack>
      )}

      {failed && (
        <Stack sx={{ width: "100%" }} spacing={2}>
          <Alert severity="error">Failed to update the data. Please try again.</Alert>
        </Stack>
      )}

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <div className="error-message-container">
          <img src={serverErrorPic} alt="Server Error" className="server-error-image" />
          <button
            className="update-button-about-section-3-styling"
            type="button"
            onClick={fetchData}
          >
            Reload
          </button>
        </div>
      )}

      {!loading && !error && aboutFounderSection && (
        <>
          <h1 className="about-page-section3-heading">
            About Founder
          </h1>

          {/* Title */}
          <div className="mt-4">
            <Label htmlFor="inputTitle">Title</Label>
            <Input
              type="text"
              id="inputTitle"
              placeholder="Enter your about section title"
              value={aboutFounderSection.title || ""}
              onChange={(e) =>
                setAboutFounderSection({
                  ...aboutFounderSection,
                  title: e.target.value,
                })
              }
            />
          </div>

          {/* SubTitle */}
          <div className="mt-4">
            <Label htmlFor="inputSubTitle">Subtitle</Label>
            <Input
              type="text"
              id="inputSubTitle"
              placeholder="Enter your about section subtitle"
              value={aboutFounderSection.subTitle || ""}
              onChange={(e) =>
                setAboutFounderSection({
                  ...aboutFounderSection,
                  subTitle: e.target.value,
                })
              }
            />
          </div>

          {/* Highlights */}
          {aboutFounderSection.highlights.map((item, index) => (
            <div key={item._id || index} className="mt-4">
              <Label htmlFor={`highlightHeading-${index}`}>
                Highlight Heading {index + 1}
              </Label>
              <Input
                type="text"
                id={`highlightHeading-${index}`}
                placeholder="Enter highlight heading"
                value={item.heading || ""}
                onChange={(e) => {
                  const newHighlights = [...aboutFounderSection.highlights];
                  newHighlights[index] = {
                    ...newHighlights[index],
                    heading: e.target.value,
                  };
                  setAboutFounderSection({
                    ...aboutFounderSection,
                    highlights: newHighlights,
                  });
                }}
              />

              <Label htmlFor={`highlightDescription-${index}`}>
                Highlight Description {index + 1}
              </Label>

              {/* ✅ CKEditor with 300 chars limit */}
              <CKEditor
                editor={ClassicEditor}
                data={item.description || ""}
                onChange={(_event, editor) => {
                  const data = editor.getData();
                  const plainText = data.replace(/<[^>]*>/g, "").trim();
                  console.log(event);
                  if (plainText.length <= 280) {
                    const newHighlights = [...aboutFounderSection.highlights];
                    newHighlights[index] = {
                      ...newHighlights[index],
                      description: data,
                    };
                    setAboutFounderSection({
                      ...aboutFounderSection,
                      highlights: newHighlights,
                    });
                  }
                }}
              />
              {/* Live counter */}
              <p
                style={{
                  fontSize: "12px",
                  marginTop: "4px",
                  color:
                    item.description.replace(/<[^>]*>/g, "").trim().length > 250
                      ? "red"
                      : "#666",
                }}
              >
               Characters Limit: {item.description.replace(/<[^>]*>/g, "").trim().length}/280
              </p>
            </div>
          ))}

          {/* Current Image Preview */}
          {aboutFounderSection.image && (
            <div className="mt-4">
              <Label>Current Image</Label>
              <div style={{ marginTop: "10px" }}>
                <img
                  src={aboutFounderSection.image}
                  alt="Current section"
                  style={{
                    maxWidth: "300px",
                    maxHeight: "200px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                  }}
                />
              </div>
            </div>
          )}

          {/* Image Upload */}
          <ImageUploadEl
            data={{
              id: imageComponentData.id,
              text: imageComponentData.text,
              urlText: aboutFounderSection.image,
            }}
              requiredWidth={550}      // required width
              requiredHeight={650}      // required height
              maxSizeMB={1}
            gettingRemoteUrl={gettingRemoteUrl}
          />

          <button
            type="button"
            className="update-button-about-section-3-styling"
            onClick={updateHandel}
          >
            Update
          </button>
        </>
      )}
    </>
  );
};

export default AboutPageSectionThree;
