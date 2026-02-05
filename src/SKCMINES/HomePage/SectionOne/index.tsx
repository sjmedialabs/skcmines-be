import './index.css';
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import ImageUploadEl from '../../ImageUpload';
import VideoUploadEl from "../../VideoUpoad"; 
import { v4 as uuidv4 } from 'uuid';
import { useState, useEffect } from 'react';
import Cookies from "js-cookie";
import * as React from 'react';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import axios from "axios";
import Modal from '@mui/material/Modal';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';

import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic/build/ckeditor';


interface Banner {
  _id?: string;
  title: string;
  subTitle: string; // stores HTML from CKEditor
  banner: string;
  enabled?: boolean;
}

const HomePageSectionOne: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const [formData, setFormData] = useState<Banner>({
    title: "",
    subTitle: "",
    banner: "",
    enabled: true
  });

  const uploadComponentData = { id: uuidv4(), text: 'Upload your background media' };
  const isVideo = (url: string) => /\.(mp4|webm|ogg)$/i.test(url);

  const gettingRemoteUrl = (_id: string, receivedUrl: string) => {
    setFormData(prev => ({ ...prev, banner: receivedUrl }));
  };

  const fetchBanners = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/homepage/banners`);
      setBanners(response.data || []);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBanners(); }, []);

  const openModal = (banner?: Banner) => {
    if (banner) {
      setEditingBanner(banner);
      setFormData({ ...banner });
    } else {
      setEditingBanner(null);
      setFormData({ title: "", subTitle: "", banner: "", enabled: true });
    }
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const saveBanner = async () => {
    // strip HTML to get plain text for character limit
    const plainText = formData.subTitle.replace(/<[^>]+>/g, '');
    if (!formData.title.trim() && !plainText.trim() && !formData.banner.trim()) {
      setError(true);
      setTimeout(() => setError(false), 5000);
      return;
    }

    try {
      const token = Cookies.get("token");

      if (editingBanner?._id) {
        console.log(editingBanner._id);
        console.log(formData)
        await axios.patch(
          `${import.meta.env.VITE_API_BASE_URL}/homepage/banners/${editingBanner._id}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/homepage/banners`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
      closeModal();
      fetchBanners();
    } catch (err) {
      console.error(err);
      setError(true);
      setTimeout(() => setError(false), 5000);
    }
  };

  const toggleBanner = async (bannerId: string, enabled: boolean) => {
    try {
      const token = Cookies.get("token");
      await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/homepage/banners/${bannerId}/toggle`,
        { enabled },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBanners();
    } catch (err) {
      console.error(err);
      setError(true);
      setTimeout(() => setError(false), 5000);
    }
  };

  if (loading) return <p>Loading banners...</p>;

  return (
    <>
      <h1 className="home-page-section1-heading">Home-Banners</h1>

      <Stack spacing={2}>
        {error && <Alert severity="error">Something went wrong!</Alert>}
        {success && <Alert severity="success">Banner saved successfully!</Alert>}
      </Stack>

      <div className="mt-4">
        <Button variant="contained" onClick={() => openModal()}>Add Banner</Button>
      </div>

      <div className="banner-list mt-4">
        {banners.map(b => (
          <div key={b._id} className="banner-item flex items-center gap-4 p-2 border rounded mb-2">
            {isVideo(b.banner) ? (
              <video src={b.banner} width={150} controls />
            ) : (
              <img src={b.banner} width={100} alt="banner" />
            )}
            <div>
              <p><strong>Title:</strong> {b.title}</p>
              <p><strong>Description:</strong> <span dangerouslySetInnerHTML={{ __html: b.subTitle }} /></p>
            </div>
            <div className="ml-auto flex gap-2">
              <Button variant="outlined" onClick={() => openModal(b)}>Edit</Button>
              <Switch checked={b.enabled} onChange={(e) => toggleBanner(b._id!, e.target.checked)} color="primary" />
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={closeModal}>
        <div
          className="modal-content p-6 bg-white rounded shadow-lg max-w-lg mx-auto mt-20"
          style={{ maxHeight: '80vh', overflowY: 'auto' }}
        >
          <h2 className="mb-4">{editingBanner ? "Edit Banner" : "Add Banner"}</h2>

          <Label htmlFor="title">Title</Label>
          <Input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          />

          <Label htmlFor="subTitle" className="mt-2">Description</Label>
          <CKEditor
            editor={ClassicEditor}
            data={formData.subTitle}
            onChange={(_event,editor) => {
              const data = editor.getData();
              const plainText = data.replace(/<[^>]+>/g, '');
              if (plainText.length <= 250) {
                setFormData(prev => ({ ...prev, subTitle: data }));
                console.log(event);
              }
            }}
            config={{
              toolbar: ['bold', 'italic', 'underline', 'link', 'bulletedList', 'numberedList']
            }}
          />
          <p className="text-sm text-gray-500">Characters Limit: {formData.subTitle.replace(/<[^>]+>/g, '').length}/250</p>

         <div className="mt-4">
          <ImageUploadEl
            data={{
              id: uploadComponentData.id + "-img",
              text: "Image",
              urlText: isVideo(formData.banner) ? "" : formData.banner
            }}
            requiredWidth={1920}
            requiredHeight={1050}
            maxSizeMB={1}
            gettingRemoteUrl={gettingRemoteUrl}
          />
        </div>

          <div className="mt-4">
            <p>Upload Video</p>
            <VideoUploadEl
              data={{ id: uploadComponentData.id + "-vid", text: "Video", urlText: isVideo(formData.banner) ? formData.banner : "" }}
              gettingRemoteUrl={gettingRemoteUrl}
            />
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outlined" onClick={closeModal}>Cancel</Button>
            <Button variant="contained" onClick={saveBanner}>{editingBanner ? "Update" : "Add"}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default HomePageSectionOne;
