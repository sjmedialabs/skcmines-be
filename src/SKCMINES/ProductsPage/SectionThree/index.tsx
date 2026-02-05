import React, { useEffect, useState } from "react";
import "./index.css";
import Input from "../../../components/form/input/InputField";
import Label from "../../../components/form/Label";
import ImageUploadEl from "../../ImageUpload";
import VideoUploadEl from "../../VideoUpoad";
import axios from "axios";
import Cookies from "js-cookie";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import serverErrorPic from "../../../assets/serverErrorPic.png";

// CKEditor
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

interface SubProduct {
  subProductTitle: string;
  subProductdescription: string;
  subProductImageUrl: string;
}

interface Product {
  _id?: string;
  bannerSection: { title: string; description: string; backgroundImageUrl: string };
  sectionOne: { title: string; description: string; imageUrl: string };
  sectionTwo: { title: string; description: string; subProducts: SubProduct[] };
  sectionThree: { videoUrl: string; videoThumbnail: string };
}

const ProductsPageSectionThree: React.FC = () => {
  // Banner
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerDescription, setBannerDescription] = useState("");
  const [bannerImage, setBannerImage] = useState("");

  // Section One
  const [sectionOneTitle, setSectionOneTitle] = useState("");
  const [sectionOneDescription, setSectionOneDescription] = useState("");
  const [sectionOneImage, setSectionOneImage] = useState("");

  // Section Two
  const [sectionTwoTitle, setSectionTwoTitle] = useState("");
  const [sectionTwoDescription, setSectionTwoDescription] = useState("");
  const [subProducts, setSubProducts] = useState<SubProduct[]>([]);

  // Section Three
  const [videoUrl, setVideoUrl] = useState("");
  const [videoThumbnail, setVideoThumbnail] = useState("");

  // Products list
  const [productsArray, setProductsArray] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [editProductId, setEditProductId] = useState<string | null>(null);

  // Image callbacks
  const setBannerImageUrl = (_id: string, url: string) => setBannerImage(url);
  const setSectionOneImageUrl = (_id: string, url: string) => setSectionOneImage(url);

  const setVideoThumbnailUrl = (_id: string, url: string) => setVideoThumbnail(url);

  // Section Two SubProducts Handlers
  const addSubProduct = () =>
    setSubProducts([...subProducts, { subProductTitle: "", subProductdescription: "", subProductImageUrl: "" }]);
  const updateSubProduct = (index: number, key: keyof SubProduct, value: string) => {
    const updated = [...subProducts];
    updated[index][key] = value;
    setSubProducts(updated);
  };
  const removeSubProduct = (index: number) => {
    const updated = [...subProducts];
    updated.splice(index, 1);
    setSubProducts(updated);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/newproductpage`);
      const data = res.data;
      if (Array.isArray(data) && data.length > 0) {
        setProductsArray(data);
      }
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = async (productId: string) => {
    setEditProductId(productId);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/newproductpage/${productId}`);
      const data: Product = res.data;

      // Banner
      setBannerTitle(data.bannerSection.title || "");
      setBannerDescription(data.bannerSection.description || "");
      setBannerImage(data.bannerSection.backgroundImageUrl || "");

      // Section One
      setSectionOneTitle(data.sectionOne.title || "");
      setSectionOneDescription(data.sectionOne.description || "");
      setSectionOneImage(data.sectionOne.imageUrl || "");

      // Section Two
      setSectionTwoTitle(data.sectionTwo.title || "");
      setSectionTwoDescription(data.sectionTwo.description || "");
      setSubProducts(data.sectionTwo.subProducts || []);

      // Section Three
      setVideoUrl(data.sectionThree.videoUrl || "");
      setVideoThumbnail(data.sectionThree.videoThumbnail || "");
    } catch (err) {
      console.error(err);
      alert("Failed to fetch product data for editing");
    }
  };

  const handleDeleteClick = async (productId: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    const token = Cookies.get("token");
    if (!token) return alert("Unauthorized!");

    try {
      const res = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/newproductpage/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        alert(res.data.message);
        fetchProducts();
      } else alert("Failed to delete product");
    } catch (err) {
      console.error(err);
      alert("Failed to delete product");
    }
  };

  const handleSaveOrUpdate = async () => {
    if (
      !bannerTitle.trim() ||
      !bannerDescription.trim() ||
      !bannerImage.trim() ||
      !sectionOneTitle.trim() ||
      !sectionOneDescription.trim() ||
      !sectionOneImage.trim() ||
      !sectionTwoTitle.trim() ||
      !sectionTwoDescription.trim() ||
      subProducts.length === 0 ||
      subProducts.some(p => !p.subProductTitle.trim() || !p.subProductdescription.trim() || !p.subProductImageUrl.trim())
    ) {
      alert("Please fill all required fields.");
      return;
    }

    const token = Cookies.get("token");
    if (!token) return alert("Unauthorized!");

    const payload: Product = {
      bannerSection: { title: bannerTitle, description: bannerDescription, backgroundImageUrl: bannerImage },
      sectionOne: { title: sectionOneTitle, description: sectionOneDescription, imageUrl: sectionOneImage },
      sectionTwo: { title: sectionTwoTitle, description: sectionTwoDescription, subProducts },
      sectionThree: { videoUrl, videoThumbnail },
    };

    try {
      if (editProductId) {
        await axios.patch(`${import.meta.env.VITE_API_BASE_URL}/newproductpage/${editProductId}`, payload, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        alert("Product updated successfully!");
      } else {
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}/newproductpage`, payload, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        alert("Product added successfully!");
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert("Failed to save/update product");
    }
  };

  const resetForm = () => {
    setBannerTitle("");
    setBannerDescription("");
    setBannerImage("");
    setSectionOneTitle("");
    setSectionOneDescription("");
    setSectionOneImage("");
    setSectionTwoTitle("");
    setSectionTwoDescription("");
    setSubProducts([]);
    setVideoUrl("");
    setVideoThumbnail("");
    setEditProductId(null);
  };

  return (
    <div className="products-page-container">
      <h1>{editProductId ? "Edit Product" : "Add New Product"}</h1>

      {loading && <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}><CircularProgress /></Box>}
      {error && (
        <div>
          <img src={serverErrorPic} alt="Server Error" />
          <button onClick={fetchProducts}>Reload</button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Banner Section */}
          <h2>Banner Section</h2>
          <Label>Title</Label>
          <Input value={bannerTitle} onChange={e => setBannerTitle(e.target.value)} placeholder="Banner title" />
          <Label>Description</Label>
          <CKEditor
            editor={ClassicEditor}
            data={bannerDescription}
            onChange={(_event, editor) => setBannerDescription(editor.getData())}
            config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
          />
          <Label>Background Image</Label>
          <ImageUploadEl data={{ id: "bannerImage", text: "Upload Banner Image", urlText: bannerImage }} requiredWidth={1920} requiredHeight={850} maxSizeMB={1} gettingRemoteUrl={setBannerImageUrl} />

          {/* Section One */}
          <h2>Section One</h2>
          <Label>Title</Label>
          <Input value={sectionOneTitle} onChange={e => setSectionOneTitle(e.target.value)} placeholder="Section one title" />
          <Label>Description</Label>
          <CKEditor
            editor={ClassicEditor}
            data={sectionOneDescription}
            onChange={(_event, editor) => setSectionOneDescription(editor.getData())}
            config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
          />
          <Label>Image</Label>
          <ImageUploadEl data={{ id: "sectionOneImage", text: "Upload Section One Image", urlText: sectionOneImage }} requiredWidth={1920} requiredHeight={850} maxSizeMB={1} gettingRemoteUrl={setSectionOneImageUrl} />

          {/* Section Two */}
          <h2>Section Two</h2>
          <Label>Title</Label>
          <Input value={sectionTwoTitle} onChange={e => setSectionTwoTitle(e.target.value)} placeholder="Section Two title" />
          <Label>Description</Label>
          <CKEditor
            editor={ClassicEditor}
            data={sectionTwoDescription}
            onChange={(_event, editor) => setSectionTwoDescription(editor.getData())}
            config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
          />

          <Label>Sub Products</Label>
         <div style={{display:"flex",justifyContent:"start",flexWrap:"wrap"}}>
           {subProducts.map((sub, index) => (
            <div key={index} className="sub-product-card" style={{backgroundColor:"#ffffff",padding:"20px",margin:"20px"}}>
              <Input value={sub.subProductTitle} onChange={e => updateSubProduct(index, "subProductTitle", e.target.value)} placeholder="Sub Product Title" />
              <Label>Description</Label>
              <CKEditor
                editor={ClassicEditor}
                data={sub.subProductdescription}
                onChange={(_event, editor) => updateSubProduct(index, "subProductdescription", editor.getData())}
                config={{ toolbar: ["bold", "italic", "link", "bulletedList", "numberedList"] }}
              />
              <Label>Image</Label>
              <ImageUploadEl
                data={{ id: `subProductImage-${index}`, text: "Upload Sub Product Image", urlText: sub.subProductImageUrl }}
                requiredWidth={1920}
                requiredHeight={850}
                maxSizeMB={1}
                gettingRemoteUrl={(_id, url) => updateSubProduct(index, "subProductImageUrl", url)}
              />
              <button type="button" onClick={() => removeSubProduct(index)} style={{ backgroundColor: "red", marginTop: "5px" }}>Remove Sub Product</button>
            </div>
          ))}
         </div>
          <button type="button" onClick={addSubProduct} className="mt-2">Add Sub Product</button>

          {/* Section Three */}
          <h2>Section Three</h2>
          {videoUrl ? <video src={videoUrl} controls poster={videoThumbnail} /> : <p>No video uploaded yet</p>}
          <VideoUploadEl data={{ id: "videoSectionThree", text: "Upload Section Three Video", urlText: videoUrl }} gettingRemoteUrl={(_id, url) => setVideoUrl(url)} />
          <Label>Video Thumbnail</Label>
          <ImageUploadEl data={{ id: "videoThumbnail", text: "Upload Video Thumbnail", urlText: videoThumbnail }} requiredWidth={1920} requiredHeight={850} maxSizeMB={1} gettingRemoteUrl={setVideoThumbnailUrl} />

          <button type="button" onClick={handleSaveOrUpdate}>{editProductId ? "Update Product" : "Save Product"}</button>

          {/* Existing Products */}
          <h2>Existing Products</h2>
          <div className="products-container">
            {productsArray.length > 0 ? productsArray.map(product => (
              <div key={product._id} className="product-card-wrapper">
                <div className="thirdPage-product-card">
                  <img src={product.bannerSection.backgroundImageUrl} alt={product.bannerSection.title} />
                  <div>
                    <h5>{product.bannerSection.title}</h5>
                    <p dangerouslySetInnerHTML={{ __html: product.bannerSection.description }} />
                    <button onClick={() => handleEditClick(product._id!)} className="bg-green-500 rounded p-2 m-2">Edit</button>
                    <button onClick={() => handleDeleteClick(product._id!)} className="bg-red-500 rounded p-2 m-2">Delete</button>
                  </div>
                </div>
              </div>
            )) : <p>No products available</p>}
          </div>
        </>
      )}
    </div>
  );
};

export default ProductsPageSectionThree;
