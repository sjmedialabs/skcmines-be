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

interface ContactDetails {
  address: string;
  phone: string;
  email: string;
  workingHours: string;
  mapEmbedLink: string;   // ✅ new field
}

const ContactPageSectionTwo: React.FC = () => {
  const [contactDetails, setContactDetails] = useState<ContactDetails>({
    address: '',
    phone: '',
    email: '',
    workingHours: '',
    mapEmbedLink: ''   // ✅ initialize
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(false);
    try {
      const token = Cookies.get("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/contactuspage`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setContactDetails(response.data.contactDetails); // Backend should return mapEmbedLink too
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async () => {
    if (
      !contactDetails.address ||
      !contactDetails.email ||
      !contactDetails.workingHours ||
      !contactDetails.mapEmbedLink   // ✅ validation
    ) {
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 5000);
      return;
    }

    const dataToSend = {
      sectionName: "contactDetails",
      data: contactDetails
    };

    try {
      const token = Cookies.get("token");
      await axios.patch(`${import.meta.env.VITE_API_BASE_URL}/contactuspage`, dataToSend, {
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
          <Alert severity="error">Failed to update the data. Please try again.</Alert>
        </Stack>
      )}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>
      )}
      {error && (
        <div className='error-message-container'>
          <img src={serverErrorPic} alt="Server Error" className='server-error-image' />
          <button className='update-button-about-section-3-styling' type='button' onClick={fetchData}>Reload</button>
        </div>
      )}
      {!loading && !error && (
        <>
          <h1 className='about-page-section3-heading'>
            Contact Contact-Details
          </h1>
          <Label htmlFor="address">Address</Label>
          <Input
            type="text"
            id="address"
            placeholder="Enter address"
            value={contactDetails.address}
            onChange={(e) => setContactDetails({ ...contactDetails, address: e.target.value })}
          />

          <Label htmlFor="phone">Call Us</Label>
          <Input
            type="text"
            id="phone"
            placeholder="Enter phone number"
            value={contactDetails.phone}
            onChange={(e) => setContactDetails({ ...contactDetails, phone: e.target.value })}
          />

          <Label htmlFor="email">Email</Label>
          <Input
            type="email"
            id="email"
            placeholder="Enter email"
            value={contactDetails.email}
            onChange={(e) => setContactDetails({ ...contactDetails, email: e.target.value })}
          />

          <Label htmlFor="workingHours">Working Hours</Label>
          <Input
            type="text"
            id="workingHours"
            placeholder="Enter working hours"
            value={contactDetails.workingHours}
            onChange={(e) => setContactDetails({ ...contactDetails, workingHours: e.target.value })}
          />

          {/* ✅ New Input for Map Embed Link */}
          <Label htmlFor="mapEmbedLink">Google Map Embed Link</Label>
          <Input
            type="text"
            id="mapEmbedLink"
            placeholder="Enter map embed link"
            value={contactDetails.mapEmbedLink}
            onChange={(e) => setContactDetails({ ...contactDetails, mapEmbedLink: e.target.value })}
          />

          <button
            type='button'
            className='update-button-about-section-3-styling'
            onClick={updateHandler}
          >
            Update
          </button>
        </>
      )}
    </>
  );
};

export default ContactPageSectionTwo;
