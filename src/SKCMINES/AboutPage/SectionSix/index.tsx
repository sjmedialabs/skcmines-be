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
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Cookies from "js-cookie";

interface Stat {
  value: string;
  label: string;
}

interface ModernEraSection {
  title: string;
  description: string;
  stats: Stat[];
  lastLine: string;
}

const ModernEraSectionComp: React.FC = () => {
  const [modernEraSection, setModernEraSection] = useState<ModernEraSection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [,setAllStatsAreExisted]=useState(true);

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
      setModernEraSection(response.data.modernEraSection);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

const updateHandler = async () => {
  const statsArray = modernEraSection?.stats ?? [];
  console.log("Stats Array:", statsArray);

  let allExist = true;

  for (let i = 0; i < statsArray.length; i++) {
    const obj = statsArray[i];

    if (!obj.label || obj.label.trim() === "" || !obj.value || obj.value.trim() === "") {
      allExist = false;
      break; // stop loop early if one is missing
    }
  }

  setAllStatsAreExisted(allExist);
  console.log("all are existed", allExist);

  const dataToSend = {
    sectionName: "modernEraSection",
    data: modernEraSection
  };

  if (
    modernEraSection?.title !== "" &&
    modernEraSection?.description !== "" &&
    modernEraSection?.stats?.length !== undefined &&
    modernEraSection?.lastLine !== "" &&
    allExist === true   // ✅ use local variable, not state
  ) {
    try {
      const token = Cookies.get("token");
      await axios.patch(`${import.meta.env.VITE_API_BASE_URL}/aboutPage`, dataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSuccess(true);
      await fetchData();
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error("Error updating data:", error);
      setFailed(true);
      setTimeout(() => setFailed(false), 5000);
    }
  } else {
    setShowErrorAlert(true);
    setTimeout(() => setShowErrorAlert(false), 10000);
  }
};


  return (
    <>
      {showErrorAlert && (
        <Stack sx={{ width: '100%' }} spacing={2}>
          <Alert severity="error">All fields are required.</Alert>
        </Stack>
      )}

      {success && (
        <Stack sx={{ width: '100%' }} spacing={2}>
          <Alert severity="success">Data updated successfully.</Alert>
        </Stack>
      )}

      {failed && (
        <Stack sx={{ width: '100%' }} spacing={2}>
          <Alert severity="error">Failed to update data. Please try again.</Alert>
        </Stack>
      )}

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <CircularProgress />
        </Box>
      )}

      {error && (
        <div className="error-message-container">
          <img src={serverErrorPic} alt="Server Error" className="server-error-image" />
          <button
            className="update-button-about-section-4-styling"
            type="button"
            onClick={fetchData}
          >
            Reload
          </button>
        </div>
      )}

      {!loading && !error && modernEraSection && (
        <>
          <h1 className="about-page-section4-heading">Hello welcome to Modern Era Section</h1>

          {/* Title */}
          <div className="mt-4">
            <Label htmlFor="modernTitle">Title</Label>
            <Input
              type="text"
              id="modernTitle"
              placeholder="Enter section title"
              value={modernEraSection.title}
              onChange={(e) =>
                setModernEraSection({
                  ...modernEraSection,
                  title: e.target.value,
                })
              }
            />
          </div>

          {/* Description */}
          <div className="mt-4">
            <Label htmlFor="modernDescription">Description</Label>
            <Input
              type="text"
              id="modernDescription"
              placeholder="Enter section description"
              value={modernEraSection.description}
              onChange={(e) =>
                setModernEraSection({
                  ...modernEraSection,
                  description: e.target.value,
                })
              }
            />
          </div>

          {/* Stats */}
          {modernEraSection.stats.map((stat, index) => (
            <div key={index} className="mt-4">
              <Label htmlFor={`statValue-${index}`}>Stat Value {index + 1}</Label>
              <Input
                type="text"
                id={`statValue-${index}`}
                placeholder="Enter stat value"
                value={stat.value}
                onChange={(e) => {
                  const newStats = [...modernEraSection.stats];
                  newStats[index] = { ...newStats[index], value: e.target.value };
                  setModernEraSection({
                    ...modernEraSection,
                    stats: newStats,
                  });
                }}
              />

              <Label htmlFor={`statLabel-${index}`}>Stat Label {index + 1}</Label>
              <Input
                type="text"
                id={`statLabel-${index}`}
                placeholder="Enter stat label"
                value={stat.label}
                onChange={(e) => {
                  const newStats = [...modernEraSection.stats];
                  newStats[index] = { ...newStats[index], label: e.target.value };
                  setModernEraSection({
                    ...modernEraSection,
                    stats: newStats,
                  });
                }}
              />
            </div>
          ))}

          {/* Last Line */}
          <div className="mt-4">
            <Label htmlFor="modernLastLine">Last Line</Label>
            <Input
              type="text"
              id="modernLastLine"
              placeholder="Enter last line"
              value={modernEraSection.lastLine}
              onChange={(e) =>
                setModernEraSection({
                  ...modernEraSection,
                  lastLine: e.target.value,
                })
              }
            />
          </div>

          <button
            type="button"
            className="update-button-about-section-3-styling"
            onClick={updateHandler}
          >
            Update
          </button>
        </>
      )}
    </>
  );
};

export default ModernEraSectionComp;
