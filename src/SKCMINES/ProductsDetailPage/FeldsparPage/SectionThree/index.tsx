import './index.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import * as React from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import serverErrorPic from "../../../../assets/serverErrorPic.png";
//import one from "../../../../assets/products/three.jpg";
import TextField from '@mui/material/TextField';
import Button from '../../../../components/ui/button/Button';
import { Modal } from '../../../../components/ui/modal';
import ImageUploadEl from '../../../ImageUpload';
import { v4 as uuidv4 } from 'uuid';
import Cookies from 'js-cookie';
import Label from '../../../../components/form/Label';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

interface SubProduct {
  _id?: string;
  subProductTitle: string;
  subProductdescription: string; // ✅ updated field name
  subProductImageUrl: string;
}

interface SectionTwo {
  title: string;
  description: string;
  subProducts: SubProduct[];
}
const MAX_CHARS = 600;
const FeldsparSectionThree: React.FC = () => {
  const [sectionTwo, setSectionTwo] = useState<SectionTwo>({
    title: '',
    description: '',
    subProducts: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [currentSub, setCurrentSub] = useState<SubProduct | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [plainTextLength, setPlainTextLength] = useState(
  currentSub?.subProductdescription
    ? currentSub.subProductdescription.replace(/<[^>]*>/g, "").trim().length
    : 0
);

// ✅ Update character counter when admin clicks "Edit"
useEffect(() => {
  if (currentSub?.subProductdescription) {
    const plainText = currentSub.subProductdescription.replace(/<[^>]*>/g, "").trim();
    setPlainTextLength(plainText.length);
  } else {
    setPlainTextLength(0);
  }
}, [currentSub]);

  const imageComponentData = { id: uuidv4(), text: 'Upload sub-product image' };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(false);
    try {
      const token = Cookies.get("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/quartzpage/4`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const fetchedSection = response.data?.sectionTwo || {};
      console.log("fetched", response.data?.sectionTwo);
      setSectionTwo({
        title: fetchedSection.title || '',
        description: fetchedSection.description || '',
        subProducts: fetchedSection.subProducts || [],
      });
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  // open modal for add/edit
  const handleOpenModal = (sub?: SubProduct, index?: number) => {
    setCurrentSub(sub || { subProductTitle: '', subProductdescription: '', subProductImageUrl: '' });
    setEditIndex(index ?? null);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCurrentSub(null);
    setEditIndex(null);
  };

  const gettingRemoteUrl = (_id: string, receivedUrl: string) => {
    if (currentSub) setCurrentSub({ ...currentSub, subProductImageUrl: receivedUrl });
  };

 const handleSaveSubProduct = () => {
  if (!currentSub) return;

  // ✅ Validation
  if (
    !currentSub.subProductTitle?.trim() ||
    !currentSub.subProductdescription?.trim() ||
    !currentSub.subProductImageUrl?.trim()
  ) {
    alert("Please fill in all fields (Title, Description, and Image) before saving.");
    return;
  }

  const updated = [...sectionTwo.subProducts];

  if (editIndex !== null) {
    // ✅ Editing → keep _id
    updated[editIndex] = currentSub;
  } else {
    // ✅ Adding new → remove _id
    const { _id, ...newSub } = currentSub;
    updated.push(newSub);
  }

  setSectionTwo({ ...sectionTwo, subProducts: updated });
  handleCloseModal();
};



  const handleDeleteSubProduct = (index: number) => {
    const updated = [...sectionTwo.subProducts];
    updated.splice(index, 1);
    setSectionTwo({ ...sectionTwo, subProducts: updated });
  };

  const handleUpdateToServer = async () => {
    try {
      const token = Cookies.get("token");
      console.log("submitting data",sectionTwo);
      await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/quartzpage/4`,
        {
          sectionName: "sectionTwo",
          data: sectionTwo,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Section updated successfully!");
    } catch (err) {
      console.error("Update failed", err);
      alert("Failed to update section.");
    }
  };

  return (
    <>
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <div className="products-page-error-message-container">
          <img src={serverErrorPic} alt="Server Error" className="products-page-server-error-image" />
          <button className="products-update-button-about-section-4-styling" onClick={fetchData}>Reload</button>
        </div>
      )}

      {!loading && !error && (
        <>
          <h2 className="products-page-section2-heading">Feldspar Page - Section Two</h2>

          {/* Section Title and Description */}
          <div className="section-two-header-inputs mb-5">
            <TextField
              label="Section Title"
              fullWidth
              margin="normal"
              value={sectionTwo.title}
              onChange={(e) => setSectionTwo({ ...sectionTwo, title: e.target.value })}
            />

            <Label>Description</Label>
            <CKEditor
              editor={ClassicEditor}
              data={sectionTwo.description}
              onChange={(_event, editor) => {
                const data = editor.getData();
                setSectionTwo({ ...sectionTwo, description: data });
              }}
            />
          </div>

          {/* Sub Products */}
          <div className="products-container">
            {sectionTwo.subProducts.map((sub, index) => (
              <div key={index} className="product-card-wrapper">
                <div className="thirdPage-product-card">
                  <img src={sub.subProductImageUrl} alt={sub.subProductTitle} className="thirdPage-product-img" />
                  <div className="thirdPage-product-body">
                    <h5 className="thirdPage-product-title">{sub.subProductTitle}</h5>
                    <div
                      className="thirdPage-product-desc"
                      style={{ color: 'black' }}
                      dangerouslySetInnerHTML={{ __html: sub.subProductdescription }}
                    />
                  </div>
                  <div className='thirdPage-product-footer'>
                    <button className="thirdPage-product-button" onClick={() => handleOpenModal(sub, index)}>Edit</button>
                    <button className="thirdPage-product-button" style={{ backgroundColor: 'red' }} onClick={() => handleDeleteSubProduct(index)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button variant="outline" onClick={() => handleOpenModal()}>+ Add Sub Product</Button>
            <Button variant="primary" onClick={handleUpdateToServer}>Update Section</Button>
          </Box>
        </>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={openModal} onClose={handleCloseModal}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 450,
            maxHeight: '80vh',
            overflowY: 'auto',
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
          }}
        >
          <h2>{editIndex !== null ? 'Edit Sub Product' : 'Add Sub Product'}</h2>
          <TextField
            label="Sub Product Title"
            fullWidth
            margin="normal"
            value={currentSub?.subProductTitle || ''}
            onChange={(e) => setCurrentSub({ ...currentSub!, subProductTitle: e.target.value })}
          />
          <div className="mt-4 mb-3">
            <Label>Sub Product Description</Label>
            <CKEditor
              editor={ClassicEditor}
              data={currentSub?.subProductdescription || ""}
              onChange={(_event, editor) => {
                const data = editor.getData();
                const plainText = data.replace(/<[^>]*>/g, "").trim();

                if (plainText.length <= MAX_CHARS) {
                  setCurrentSub(prev => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      subProductdescription: data,
                      subProductTitle: prev.subProductTitle ?? "",
                      subProductImageUrl: prev.subProductImageUrl ?? "",
                      // ✅ No need to force _id for new items
                      _id: prev._id ?? undefined,
                    };
                  });
                  setPlainTextLength(plainText.length);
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

              {/* ✅ Character Counter */}
              <p
                style={{
                  fontSize: "12px",
                  marginTop: "4px",
                  color: plainTextLength > MAX_CHARS - 20 ? "red" : "#666",
                }}
              >
                Characters Limit {plainTextLength}/{MAX_CHARS}
              </p>
            </div>

          {currentSub?.subProductImageUrl && (
            <div className="mt-3">
              <Label>Current Image</Label>
              <img src={currentSub.subProductImageUrl} alt="Product" style={{ maxWidth: '100%', marginTop: '5px', borderRadius: '8px' }} />
            </div>
          )}

          <ImageUploadEl
            data={{ id: imageComponentData.id, text: imageComponentData.text, urlText: currentSub?.subProductImageUrl || '' }}
            requiredWidth={425}
            requiredHeight={467}
            maxSizeMB={1}
            gettingRemoteUrl={gettingRemoteUrl}
          />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button variant="outline" onClick={handleCloseModal}>Cancel</Button>
            <Button variant="primary" onClick={handleSaveSubProduct}>Save</Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default FeldsparSectionThree; 
