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
import Modal from '@mui/material/Modal';
import Button from '@mui/material/Button';

interface Certificate {
  _id?: string;
  title: string;
  subTitle: string;
  image: string;
}

const HomePageSectionSeven: React.FC = () => {
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionSubTitle, setSectionSubTitle] = useState("");
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSubTitle, setBannerSubTitle] = useState("");
  const [bannerBackgroundImage, setBannerBackgroundImage] = useState("");
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<Certificate | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const [formData, setFormData] = useState<Certificate>({
    title: "",
    subTitle: "",
    image: ""
  });

  const uploadComponentData = { id: uuidv4(), text: 'Upload Certificate Image' };

  const gettingRemoteUrl = (id: string, receivedUrl: string) => {
    if (id === "bannerBackgroundImage") {
      setBannerBackgroundImage(receivedUrl);
    } else {
      setFormData(prev => ({ ...prev, image: receivedUrl }));
    }
  };

  const fetchData = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/homepage`);
      if (response.status === 200 && response.data) {
        const certSection = response.data.certificationsSection;
        if (certSection) {
          setSectionTitle(certSection.title || "");
          setSectionSubTitle(certSection.subTitle || "");
          setBannerTitle(certSection.bannerTitle || "");
          setBannerSubTitle(certSection.bannerSubTitle || "");
          setBannerBackgroundImage(certSection.bannerBackgroundImage || "");
          setCertificates(certSection.certificates || []);
        }
      }
    } catch (err) {
      console.error("Fetch failed:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = (cert?: Certificate, index?: number) => {
    if (cert !== undefined && index !== undefined) {
      setEditingCert(cert);
      setEditingIndex(index);
      setFormData({ ...cert });
    } else {
      setEditingCert(null);
      setEditingIndex(null);
      setFormData({ title: "", subTitle: "", image: "" });
    }
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleAddOrUpdateCertificate = () => {
    if (!formData.title.trim()) {
      alert("Title is required.");
      return;
    }
    if (formData.title.length > 40) {
      alert("Title cannot exceed 40 characters.");
      return;
    }
    if (formData.subTitle.length > 60) {
      alert("Subtitle cannot exceed 60 characters.");
      return;
    }
    if (!formData.image.trim()) {
      alert("Please upload a certificate image.");
      return;
    }

    if (editingIndex !== null) {
      const updated = [...certificates];
      updated[editingIndex] = formData;
      setCertificates(updated);
    } else {
      setCertificates(prev => [...prev, formData]);
    }
    closeModal();
  };

  const handleDeleteCertificate = (index: number) => {
    if (window.confirm("Are you sure you want to delete this certificate?")) {
      const updated = certificates.filter((_, i) => i !== index);
      setCertificates(updated);
    }
  };

  const handleSaveSection = async () => {
    try {
      const token = Cookies.get("token");
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/homepage`,
        {
          sectionName: "certificationsSection",
          data: {
            title: sectionTitle,
            subTitle: sectionSubTitle,
            bannerTitle: bannerTitle,
            bannerSubTitle: bannerSubTitle,
            bannerBackgroundImage: bannerBackgroundImage,
            certificates: certificates
          }
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 200) {
        setSuccess(true);
        setError(false);
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err) {
      console.error("Save failed:", err);
      setError(true);
      setTimeout(() => setError(false), 5000);
    }
  };

  if (loading) return <p className="p-6">Loading Certifications section...</p>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="home-page-common-section-heading mb-6">Home - Certifications Section</h1>

      <Stack spacing={2} className="mb-4">
        {error && <Alert severity="error">Something went wrong while processing the section.</Alert>}
        {success && <Alert severity="success">Certifications section saved successfully!</Alert>}
      </Stack>

      {/* Hero Banner Section Form */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm mb-6">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">Hero Banner Headers</h2>
        
        <Label htmlFor="bannerTitle">Banner Title</Label>
        <Input
          type="text"
          id="bannerTitle"
          value={bannerTitle}
          onChange={(e) => setBannerTitle(e.target.value)}
          placeholder="e.g., Our Certifications"
        />

        <div className="mt-4">
          <Label htmlFor="bannerSubTitle">Banner Subtitle</Label>
          <Input
            type="text"
            id="bannerSubTitle"
            value={bannerSubTitle}
            onChange={(e) => setBannerSubTitle(e.target.value)}
            placeholder="e.g., Global standards of quality, safety, and environmental responsibility."
          />
        </div>

        <div className="mt-4 p-4 border border-dashed border-gray-300 rounded-lg bg-gray-50">
          <ImageUploadEl
            data={{
              id: "bannerBackgroundImage",
              text: "Upload Banner Background Image",
              urlText: bannerBackgroundImage
            }}
            requiredWidth={1920}
            requiredHeight={400}
            maxSizeMB={5}
            gettingRemoteUrl={gettingRemoteUrl}
          />
        </div>

        {bannerBackgroundImage && (
          <div className="mt-4 p-2 bg-gray-50 border border-gray-200 rounded text-center">
            <p className="text-xs text-gray-500 mb-2 font-semibold">Banner Background Preview:</p>
            <img src={bannerBackgroundImage} alt="Banner Background Preview" className="max-h-36 mx-auto object-contain border rounded p-1 bg-white shadow-sm" />
          </div>
        )}
      </div>

      {/* Section Title & Subtitle Form */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm mb-6">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">Section Headers</h2>
        
        <Label htmlFor="sectionTitle">Section Title</Label>
        <Input
          type="text"
          id="sectionTitle"
          value={sectionTitle}
          onChange={(e) => setSectionTitle(e.target.value)}
          placeholder="e.g., Our Certifications"
        />

        <div className="mt-4">
          <Label htmlFor="sectionSubTitle">Section Subtitle</Label>
          <Input
            type="text"
            id="sectionSubTitle"
            value={sectionSubTitle}
            onChange={(e) => setSectionSubTitle(e.target.value)}
            placeholder="e.g., We are committed to global standards..."
          />
        </div>
      </div>

      {/* Certificates List & Add Options */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Certificates Grid List</h2>
          <Button variant="contained" size="small" onClick={() => openModal()}>Add Certificate</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certificates.map((cert, index) => (
            <div key={index} className="flex gap-4 p-4 border border-gray-200 rounded-lg bg-gray-50 items-center justify-between shadow-sm">
              <div className="flex gap-4 items-center min-w-0">
                <div className="flex-shrink-0 bg-white border border-gray-200 rounded p-1">
                  <img src={cert.image} className="object-contain h-16 w-16" alt={cert.title} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-gray-800 truncate text-base">{cert.title}</h4>
                  <p className="text-gray-500 text-xs truncate mt-0.5">{cert.subTitle}</p>
                </div>
              </div>
              <div className="flex flex-shrink-0 gap-2">
                <Button variant="outlined" size="small" onClick={() => openModal(cert, index)}>Edit</Button>
                <Button variant="outlined" color="error" size="small" onClick={() => handleDeleteCertificate(index)}>Delete</Button>
              </div>
            </div>
          ))}
          {certificates.length === 0 && (
            <p className="text-gray-400 italic text-center py-6 col-span-2">No certificates added yet. Click Add Certificate to begin.</p>
          )}
        </div>

        <div className="mt-8 flex justify-end">
          <button className="update-common-button-styling" onClick={handleSaveSection}>
            Save Section
          </button>
        </div>
      </div>

      {/* Add / Edit Certificate Modal */}
      <Modal open={modalOpen} onClose={closeModal}>
        <div
          className="modal-content p-6 bg-white rounded-lg shadow-xl max-w-lg mx-auto mt-20 border border-gray-200"
          style={{ maxHeight: '80vh', overflowY: 'auto' }}
        >
          <h2 className="mb-4 text-xl font-bold text-gray-800">{editingCert ? "Edit Certificate" : "Add Certificate"}</h2>

          <Label htmlFor="certTitle">Certificate Title</Label>
          <Input
            type="text"
            id="certTitle"
            value={formData.title}
            onChange={(e) => {
              if (e.target.value.length <= 40) {
                setFormData(prev => ({ ...prev, title: e.target.value }));
              }
            }}
            placeholder="e.g., ISO 9001:2015"
          />
          <p className="text-xs text-gray-500 mt-1">Characters Limit: {formData.title.length}/40</p>

          <div className="mt-4">
            <Label htmlFor="certSubTitle">Certificate Subtitle / Scope</Label>
            <Input
              type="text"
              id="certSubTitle"
              value={formData.subTitle}
              onChange={(e) => {
                if (e.target.value.length <= 60) {
                  setFormData(prev => ({ ...prev, subTitle: e.target.value }));
                }
              }}
              placeholder="e.g., Quality Management System"
            />
            <p className="text-xs text-gray-500 mt-1">Characters Limit: {formData.subTitle.length}/60</p>
          </div>

          <div className="mt-4 p-4 border border-dashed border-gray-300 rounded-lg bg-gray-50">
            <ImageUploadEl
              data={{
                id: uploadComponentData.id,
                text: "Upload Certificate Image",
                urlText: formData.image
              }}
              requiredWidth={100}
              requiredHeight={100}
              maxSizeMB={5}
              gettingRemoteUrl={gettingRemoteUrl}
            />
          </div>

          {formData.image && (
            <div className="mt-4 p-2 bg-gray-50 border border-gray-200 rounded text-center">
              <p className="text-xs text-gray-500 mb-2 font-semibold">Image Preview:</p>
              <img src={formData.image} alt="Preview" className="max-h-36 mx-auto object-contain border rounded p-1 bg-white shadow-sm" />
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3 border-t pt-4">
            <Button variant="outlined" size="small" onClick={closeModal}>Cancel</Button>
            <Button variant="contained" size="small" onClick={handleAddOrUpdateCertificate}>{editingCert ? "Update" : "Add"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default HomePageSectionSeven;
