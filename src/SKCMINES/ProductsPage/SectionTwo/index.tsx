//import React from 'react';
import './index.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import * as React from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import serverErrorPic from "../../../assets/serverErrorPic.png";
import one from "../../../assets/products/three.jpg";
import TextField from '@mui/material/TextField';
import Button from '../../../components/ui/button/Button';
import { Modal } from '../../../components/ui/modal';
import ImageUploadEl from '../../ImageUpload';
import { v4 as uuidv4 } from 'uuid'; 
import Cookies from 'js-cookie';

// CKEditor
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import Label from '../../../components/form/Label';

interface Product {
  toUrl: string;
  _id: string;
  title: string;
  description: string;
  image: string;
}

const ProductsPageSectionTwo: React.FC = () => {
  const [productsArray, setProductsArray] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Product | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const imageComponentData = { id: uuidv4(), text: 'Upload your background image' };

  const gettingRemoteUrl = (_id: string, receivedUrl: string) => {
    if (editData) setEditData({ ...editData, image: receivedUrl });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(false);
    try {
      const token = Cookies.get("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/productspage`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProductsArray(response.data.productsSection);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (product: Product) => {
    setEditData(product);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditData(null);
  };

  const handleInputChange = (field: keyof Product, value: string) => {
    if (editData) setEditData({ ...editData, [field]: value });
  };

  const handleUpdate = async () => {
    if (!editData || !editData._id) return;
    try {
      const token = Cookies.get("token");
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/productspage/productsection`,
        {
          action: "edit",
          product: {
            _id: editData._id,
            title: editData.title,
            description: editData.description,
            image: editData.image,
            toUrl: editData.toUrl
          }
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProductsArray(response.data.productsSection || []);
      handleCloseModal();
    } catch (err) {
      console.error("Update failed", err);
      alert("Failed to update product.");
    }
  };

  const handleDeleteClick = (product: Product) => {
    setProductToDelete(product);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete || !productToDelete._id) return;
    try {
      const token = Cookies.get("token");
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/productspage/productsection`,
        { action: "delete", product: { _id: productToDelete._id } },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProductsArray(response.data.productsSection || []);
      setDeleteModalOpen(false);
      setProductToDelete(null);
    } catch (err) {
      console.error("Delete failed", err);
      alert("Failed to delete product.");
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
          <h2 className="products-page-section2-heading">
            ProductsPage- Products
          </h2>
          <div className="products-container">
            {productsArray.map((product, index) => (
              <div key={index} className="product-card-wrapper">
                <div className="thirdPage-product-card">
                  <img src={product.image || one} alt={product.title} className="thirdPage-product-img" />
                  <div className="thirdPage-product-body">
                    <h5 className="thirdPage-product-title">{product.title}</h5>
                    <p className="thirdPage-product-desc">{product.description}</p>
                  </div>
                  <div className='thirdPage-product-footer'>
                    <button className="thirdPage-product-button" onClick={() => handleEditClick(product)}>Edit</button>
                    <button className="thirdPage-product-button" style={{ backgroundColor: 'red' }} onClick={() => handleDeleteClick(product)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={openModal}
        onClose={handleCloseModal}
        aria-labelledby="edit-product-modal"
        aria-describedby="modal-to-edit-product"
      >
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
          <h2>Edit Product</h2>
          <TextField
            label="Title"
            fullWidth
            margin="normal"
            value={editData?.title || ''}
            onChange={(e) => handleInputChange('title', e.target.value)}
          />
          <Label>Description (max 300 chars)</Label>
          <CKEditor
            editor={ClassicEditor}
            data={editData?.description || ''}
            onChange={(_event, editor) => {
              const data = editor.getData();
              console.log({ event, editor, data });
              const plainText = data.replace(/<[^>]*>/g, "").trim();
              if (plainText.length <= 100) setEditData({ ...editData!, description: data });
            }}
            config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
          />
          <p style={{ fontSize: '12px', color: editData ? (editData.description.replace(/<[^>]*>/g, "").length > 80 ? 'red' : '#666') : '#666' }}>
            Characters Limit:{editData ? editData.description.replace(/<[^>]*>/g, "").length : 0}/100
          </p>

          {/* Image Preview */}
          {editData?.image && (
            <div className="mt-3">
              <Label>Current Image</Label>
              <img src={editData.image} alt="Product" style={{ maxWidth: '100%', marginTop: '5px', borderRadius: '8px' }} />
            </div>
          )}

          <ImageUploadEl
            data={{ id: imageComponentData.id, text: imageComponentData.text, urlText: editData?.image || '' }}
              requiredWidth={330}      // required width
  requiredHeight={200}      // required height
  maxSizeMB={1}
            gettingRemoteUrl={gettingRemoteUrl}
          />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button variant="outline" onClick={handleCloseModal}>Cancel</Button>
            <Button variant="primary" onClick={handleUpdate}>Update</Button>
          </Box>
        </Box>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        aria-labelledby="delete-product-modal"
        aria-describedby="modal-to-delete-product"
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 350,
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
            textAlign: 'center',
          }}
        >
          <h3>Delete Product</h3>
          <p>Are you sure you want to delete this product?</p>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="outline" onClick={handleConfirmDelete}>Delete</Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default ProductsPageSectionTwo;
