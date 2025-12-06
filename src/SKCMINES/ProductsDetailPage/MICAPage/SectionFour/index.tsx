import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import "./index.css";
import Label from "../../../../components/form/Label";
import Input from "../../../../components/form/input/InputField";
import ImageUploadEl from "../../../ImageUpload";
import { v4 as uuidv4 } from 'uuid';

type SubProduct = {
  _id?: string;
  title: string;
  image?: string;
};


const SectionFour = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subProducts, setSubProducts] = useState<SubProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingSubProduct, setEditingSubProduct] = useState<SubProduct | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [, setIsAdding] = useState(false);

  const imageComponentData = {
    id: uuidv4(),
    text: 'Upload your background image',
  };

  const gettingRemoteUrl = (_id: string, receivedUrl: string) => {
    if (editingSubProduct) {
      setEditingSubProduct(prev => prev ? { ...prev, image: receivedUrl } : prev);
    }
  };

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/micapage`);
        const data = res.data?.sectionThree || {};
        setTitle(data.title || "");
        setDescription(data.description || "");
        setSubProducts(data.subProducts || []);
      } catch (error) {
        console.error("Failed to fetch Section Four:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Update section
  const handleUpdate = async () => {
    setSaving(true);
    try {
      const token = Cookies.get("token");
      if (!token) {
        alert("User not authenticated.");
        return;
      }

      await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/micapage`,
        {
          sectionName: "sectionThree",
          data: { title, description },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Section updated successfully!");
    } catch (err) {
      console.error("Error updating Section:", err);
      alert("Failed to update Section.");
    } finally {
      setSaving(false);
    }
  };

  // Save or Edit SubProduct
  const saveEditSubProduct = async () => {
    if (!editingSubProduct) return;

    try {
      const token = Cookies.get("token");
      if (!token) {
        alert("User not authenticated.");
        return;
      }

      const action = editingSubProduct._id ? "edit" : "add";

      const res = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/micapage/sectionthree/subproducts`,
        {
          action,
          subProduct: editingSubProduct,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSubProducts(res.data.sectionThree.subProducts || []);
      setEditingSubProduct(null);
      setIsAdding(false);
    } catch (error) {
      console.error("Error saving subproduct:", error);
      alert("Failed to save subproduct.");
    }
  };

  // Delete SubProduct
  const confirmDeleteSubProduct = async () => {
    if (!deleteConfirmId) return;

    try {
      const token = Cookies.get("token");
      if (!token) {
        alert("User not authenticated.");
        return;
      }

      const res = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/micapage/sectionthree/subproducts`,
        {
          action: "delete",
          subProduct: { _id: deleteConfirmId },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSubProducts(res.data.sectionThree.subProducts || []);
      setDeleteConfirmId(null);
    } catch (error) {
      console.error("Error deleting subproduct:", error);
      alert("Failed to delete subproduct.");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="mica-section-four">
      <h2 className="dashboard-title">MICA Page Subproducts Section</h2>

      <Label>Section Title</Label>
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Section title"
      />

      <Label>Section Description</Label>
      <textarea
        className="form-textarea"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button className="save-button" onClick={handleUpdate} disabled={saving}>
        {saving ? "Updating..." : "Update"}
      </button>


      <button
        className="add-button"
        onClick={() => {
          setEditingSubProduct({ title: "", image: "" });
          setIsAdding(true);
        }}
      >
        Add Product
      </button>

      <div className="subproducts-grid">
        {subProducts.map((sp) => (
          <div key={sp._id} className="subproduct-card">
            {sp.image && <img src={sp.image} alt={sp.title} className="subproduct-image" />}
            <p className="subproduct-title">{sp.title}</p>

            <div className="subproduct-actions">
              <button onClick={() => setEditingSubProduct(sp)}>Edit</button>
              <button onClick={() => setDeleteConfirmId(sp._id!)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {editingSubProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>{editingSubProduct._id ? "Edit SubProduct" : "Add SubProduct"}</h4>
            <Label>Title</Label>
            <Input
              value={editingSubProduct.title}
              onChange={(e) =>
                setEditingSubProduct({ ...editingSubProduct, title: e.target.value })
              }
              placeholder="Subproduct title"
            />
            <Label>Image</Label>
            <ImageUploadEl
              data={{
                id: imageComponentData.id,
                text: imageComponentData.text,
                urlText: editingSubProduct?.image || "",
              }}
                requiredWidth={250}      // required width
  requiredHeight={280}      // required height
  maxSizeMB={1}
              gettingRemoteUrl={gettingRemoteUrl}
            />

            <div className="modal-actions">
              <button onClick={saveEditSubProduct}>
                {editingSubProduct._id ? "Save" : "Add"}
              </button>
              <button onClick={() => setEditingSubProduct(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>Confirm Deletion</h4>
            <p>Are you sure you want to delete this subproduct?</p>
            <div className="modal-actions">
              <button className="delete-btn" onClick={confirmDeleteSubProduct}>
                Confirm
              </button>
              <button onClick={() => setDeleteConfirmId(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SectionFour;
