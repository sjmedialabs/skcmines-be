import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import "./index.css";

interface SEOMeta {
  _id?: string;
  pageSlug: string;
  pageName: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogImage: string;
  robotsMeta: string;
  canonicalUrl: string;
  isActive: boolean;
}

interface SEOSettings {
  _id?: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  defaultMetaKeywords: string;
  defaultOgImage: string;
  ogSiteName: string;
  titleTemplate: string;
  globalRobotsMeta: string;
}

const defaultPages = [
  { slug: "/", name: "Home" },
  { slug: "/about", name: "About" },
  { slug: "/products", name: "Products" },
  { slug: "/mica", name: "MICA" },
  { slug: "/quartz", name: "Quartz" },
  { slug: "/feldspar", name: "Feldspar" },
  { slug: "/clay", name: "Clay" },
  { slug: "/csr", name: "CSR" },
  { slug: "/contact-us", name: "Contact" },
];

const SEOPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"pages" | "settings">("pages");
  const [seoPages, setSeoPages] = useState<SEOMeta[]>([]);
  const [settings, setSettings] = useState<SEOSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingPage, setEditingPage] = useState<SEOMeta | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const API_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pagesRes, settingsRes] = await Promise.all([
        axios.get(`${API_URL}/api/seo/meta`),
        axios.get(`${API_URL}/api/seo/settings`),
      ]);
      setSeoPages(pagesRes.data.data || []);
      setSettings(settingsRes.data.data || {
        defaultMetaTitle: "SKC Mines - Premium Minerals",
        defaultMetaDescription: "",
        defaultMetaKeywords: "",
        defaultOgImage: "",
        ogSiteName: "SKC Mines",
        titleTemplate: "%s | SKC Mines",
        globalRobotsMeta: "index, follow"
      });
    } catch (err) {
      console.error("Error fetching SEO data:", err);
      showMessage("error", "Failed to load SEO data");
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const getToken = () => Cookies.get("token");

  const handleSavePage = async (page: SEOMeta) => {
    setSaving(true);
    const token = getToken();
    try {
      if (page._id) {
        await axios.put(`${API_URL}/api/seo/meta/${page._id}`, page, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post(`${API_URL}/api/seo/meta`, page, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      showMessage("success", "SEO settings saved successfully");
      setEditingPage(null);
      fetchData();
      // Clear prerender cache
      try {
        await axios.post(`${API_URL.replace('api.skcmines.com', '127.0.0.1:3033')}/clear-cache`);
      } catch {}
    } catch (err: any) {
      console.error("Error saving SEO:", err);
      const errorMsg = err.response?.data?.error || "Failed to save SEO settings";
      showMessage("error", errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    const token = getToken();
    try {
      await axios.put(`${API_URL}/api/seo/settings`, settings, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showMessage("success", "Global settings saved successfully");
    } catch (err: any) {
      console.error("Error saving settings:", err);
      const errorMsg = err.response?.data?.error || "Failed to save settings";
      showMessage("error", errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePage = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this SEO entry?")) return;
    const token = getToken();
    try {
      await axios.delete(`${API_URL}/api/seo/meta/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showMessage("success", "SEO entry deleted");
      fetchData();
    } catch (err) {
      showMessage("error", "Failed to delete");
    }
  };

  const getPageSEO = (slug: string): SEOMeta | undefined => {
    return seoPages.find((p) => p.pageSlug === slug);
  };

  const startEditPage = (slug: string, name: string) => {
    const existing = getPageSEO(slug);
    if (existing) {
      setEditingPage(existing);
    } else {
      setEditingPage({
        pageSlug: slug,
        pageName: name,
        metaTitle: name + " | SKC Mines",
        metaDescription: "",
        metaKeywords: "",
        ogImage: "",
        robotsMeta: "index, follow",
        canonicalUrl: "",
        isActive: true,
      });
    }
  };

  if (loading) {
    return <div className="seo-page"><p>Loading SEO settings...</p></div>;
  }

  return (
    <div className="seo-page">
      <h1>SEO Management</h1>

      {message && (
        <div className={`message ${message.type}`}>{message.text}</div>
      )}

      <div className="tabs">
        <button
          className={activeTab === "pages" ? "active" : ""}
          onClick={() => setActiveTab("pages")}
        >
          Page SEO
        </button>
        <button
          className={activeTab === "settings" ? "active" : ""}
          onClick={() => setActiveTab("settings")}
        >
          Global Settings
        </button>
      </div>

      {activeTab === "pages" && (
        <div className="pages-section">
          {editingPage ? (
            <div className="edit-form">
              <h3>Edit SEO: {editingPage.pageName} ({editingPage.pageSlug})</h3>
              <div className="form-group">
                <label>Meta Title</label>
                <input
                  type="text"
                  value={editingPage.metaTitle}
                  onChange={(e) => setEditingPage({ ...editingPage, metaTitle: e.target.value })}
                  placeholder="Page Title | SKC Mines"
                  maxLength={70}
                />
                <small>{editingPage.metaTitle.length}/70 characters</small>
              </div>
              <div className="form-group">
                <label>Meta Description</label>
                <textarea
                  value={editingPage.metaDescription}
                  onChange={(e) => setEditingPage({ ...editingPage, metaDescription: e.target.value })}
                  placeholder="A brief description of the page (150-160 characters)"
                  rows={3}
                  maxLength={160}
                />
                <small>{editingPage.metaDescription.length}/160 characters</small>
              </div>
              <div className="form-group">
                <label>Meta Keywords</label>
                <input
                  type="text"
                  value={editingPage.metaKeywords}
                  onChange={(e) => setEditingPage({ ...editingPage, metaKeywords: e.target.value })}
                  placeholder="keyword1, keyword2, keyword3"
                />
              </div>
              <div className="form-group">
                <label>OG Image URL</label>
                <input
                  type="text"
                  value={editingPage.ogImage}
                  onChange={(e) => setEditingPage({ ...editingPage, ogImage: e.target.value })}
                  placeholder="https://skcmines.com/og-image.jpg"
                />
              </div>
              <div className="form-group">
                <label>Robots Meta</label>
                <select
                  value={editingPage.robotsMeta}
                  onChange={(e) => setEditingPage({ ...editingPage, robotsMeta: e.target.value })}
                >
                  <option value="index, follow">Index, Follow</option>
                  <option value="noindex, follow">No Index, Follow</option>
                  <option value="index, nofollow">Index, No Follow</option>
                  <option value="noindex, nofollow">No Index, No Follow</option>
                </select>
              </div>
              <div className="form-group">
                <label>Canonical URL (optional)</label>
                <input
                  type="text"
                  value={editingPage.canonicalUrl}
                  onChange={(e) => setEditingPage({ ...editingPage, canonicalUrl: e.target.value })}
                  placeholder="https://skcmines.com/page"
                />
              </div>
              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    checked={editingPage.isActive}
                    onChange={(e) => setEditingPage({ ...editingPage, isActive: e.target.checked })}
                  />
                  Active
                </label>
              </div>
              <div className="form-actions">
                <button onClick={() => handleSavePage(editingPage)} disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
                <button onClick={() => setEditingPage(null)} className="secondary">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="pages-list">
              <h3>Configure SEO for each page:</h3>
              <table>
                <thead>
                  <tr>
                    <th>Page</th>
                    <th>URL</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {defaultPages.map((page) => {
                    const seo = getPageSEO(page.slug);
                    return (
                      <tr key={page.slug}>
                        <td>{page.name}</td>
                        <td>{page.slug}</td>
                        <td>
                          <span className={`status ${seo ? "configured" : "not-configured"}`}>
                            {seo ? "Configured" : "Not Set"}
                          </span>
                        </td>
                        <td>
                          <button onClick={() => startEditPage(page.slug, page.name)}>
                            {seo ? "Edit" : "Configure"}
                          </button>
                          {seo && (
                            <button onClick={() => handleDeletePage(seo._id!)} className="delete">
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "settings" && settings && (
        <div className="settings-section">
          <h3>Global SEO Settings</h3>
          <div className="form-group">
            <label>Default Meta Title</label>
            <input
              type="text"
              value={settings.defaultMetaTitle}
              onChange={(e) => setSettings({ ...settings, defaultMetaTitle: e.target.value })}
              placeholder="SKC Mines - Premium Minerals"
            />
          </div>
          <div className="form-group">
            <label>Default Meta Description</label>
            <textarea
              value={settings.defaultMetaDescription}
              onChange={(e) => setSettings({ ...settings, defaultMetaDescription: e.target.value })}
              rows={3}
            />
          </div>
          <div className="form-group">
            <label>Default Keywords</label>
            <input
              type="text"
              value={settings.defaultMetaKeywords}
              onChange={(e) => setSettings({ ...settings, defaultMetaKeywords: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>OG Site Name</label>
            <input
              type="text"
              value={settings.ogSiteName}
              onChange={(e) => setSettings({ ...settings, ogSiteName: e.target.value })}
              placeholder="SKC Mines"
            />
          </div>
          <div className="form-group">
            <label>Title Template</label>
            <input
              type="text"
              value={settings.titleTemplate}
              onChange={(e) => setSettings({ ...settings, titleTemplate: e.target.value })}
              placeholder="%s | SKC Mines"
            />
            <small>Use %s for page title</small>
          </div>
          <div className="form-group">
            <label>Default OG Image</label>
            <input
              type="text"
              value={settings.defaultOgImage}
              onChange={(e) => setSettings({ ...settings, defaultOgImage: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Global Robots Meta</label>
            <select
              value={settings.globalRobotsMeta}
              onChange={(e) => setSettings({ ...settings, globalRobotsMeta: e.target.value })}
            >
              <option value="index, follow">Index, Follow</option>
              <option value="noindex, follow">No Index, Follow</option>
            </select>
          </div>
          <button onClick={handleSaveSettings} disabled={saving}>
            {saving ? "Saving..." : "Save Global Settings"}
          </button>
        </div>
      )}
    </div>
  );
};

export default SEOPage;
