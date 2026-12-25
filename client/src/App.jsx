

import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://findit-cczk.onrender.com/api/items";

const readResponseBody = async (response) => {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
};

function App() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState("home");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "lost",
    category: "Electronics",
    location: "",
    date: ""
  });

  // 1. Load all items from MongoDB through the backend
  const loadItems = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const response = await fetch(API_URL);
      const data = await readResponseBody(response);

      if (!response.ok) {
        throw new Error(data.message || "Could not load items.");
      }

      if (!Array.isArray(data)) {
        throw new Error("The server returned an unexpected items response.");
      }

      setItems(data);
    } catch (error) {
      console.error("Could not load items:", error);
      setLoadError(error.message || "Unable to load items. Please check the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  // 2. Handle the report form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await readResponseBody(response);

      if (!response.ok) {
        setFeedback({
          type: "error",
          message: data.message || "Could not report item."
        });
        return;
      }

      setFeedback({ type: "success", message: "Item reported successfully!" });

      setForm({
        title: "",
        description: "",
        type: "lost",
        category: "Electronics",
        location: "",
        date: ""
      });

      await loadItems();
      setPage("browse");
    } catch (error) {
      console.error("Report error:", error);
      setFeedback({
        type: "error",
        message: "Unable to submit the report. Please check the server and try again."
      });
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Update item status
  const updateStatus = async (id, newStatus) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await readResponseBody(response);

      if (!response.ok) {
        setFeedback({
          type: "error",
          message: data.message || "Could not update item."
        });
        return;
      }

      setFeedback({ type: "success", message: "Item status updated successfully!" });
      await loadItems();
    } catch (error) {
      console.error("Status update error:", error);
      setFeedback({
        type: "error",
        message: "Unable to update the item. Please check the server and try again."
      });
    }
  };

  // 4. Delete an item
  const deleteItem = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmDelete) {
      return;
    }

    setFeedback(null);

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const data = await readResponseBody(response);

      if (!response.ok) {
        setFeedback({
          type: "error",
          message: data.message || "Could not delete item."
        });
        return;
      }

      setFeedback({ type: "success", message: "Item deleted successfully!" });
      await loadItems();
    } catch (error) {
      console.error("Delete error:", error);
      setFeedback({
        type: "error",
        message: "Unable to delete the item. Please check the server and try again."
      });
    }
  };

  // 5. Search and filter items
  const filteredItems = items.filter((item) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      [item.title, item.description, item.location].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      );

    const matchesType =
      type === "all" || item.type === type;

    const matchesStatus =
      status === "all" || item.status === status;

    return matchesSearch && matchesType && matchesStatus;
  });

  // 6. Calculate dashboard statistics
  const totalItems = items.length;
  const lostItems = items.filter(
    (item) => item.type === "lost"
  ).length;
  const foundItems = items.filter(
    (item) => item.type === "found"
  ).length;

  return (
    <div className="app">

      {/* Navigation Bar */}
      <nav className="navbar">
        <h2>🔎 FindIt</h2>

        <div className="nav-links">
          <button onClick={() => setPage("home")}>
            Home
          </button>

          <button onClick={() => setPage("browse")}>
            Browse Items
          </button>

          <button onClick={() => setPage("report")}>
            Report Item
          </button>
        </div>
      </nav>

      {feedback && (
        <p className={`feedback ${feedback.type}`} role={feedback.type === "error" ? "alert" : "status"}>
          {feedback.message}
        </p>
      )}

      {/* Home Page */}
      {page === "home" && (
        <main className="hero">

          <p className="tagline">
            CAMPUS LOST & FOUND PORTAL
          </p>

          <h1>
            Lost something? <br />
            Let's help you find it.
          </h1>

          <p>
            A simple place for students to report lost belongings
            and help others recover their items.
          </p>

          <div className="hero-buttons">
            <button onClick={() => setPage("browse")}>
              Browse Items
            </button>

            <button onClick={() => setPage("report")}>
              Report an Item
            </button>
          </div>

          {/* Dashboard Statistics */}
          <div className="stats">
            <div>
              <h2>{totalItems}</h2>
              <p>Total Reports</p>
            </div>

            <div>
              <h2>{lostItems}</h2>
              <p>Lost Items</p>
            </div>

            <div>
              <h2>{foundItems}</h2>
              <p>Found Items</p>
            </div>
          </div>

        </main>
      )}

      {/* Browse Items Page */}
      {page === "browse" && (
        <main className="content">

          <h1>Browse Items</h1>

          <p>
            Explore reported lost and found belongings.
          </p>

          {/* Search and Filters */}
          <div className="filters">

            <input
              type="text"
              aria-label="Search by item title, description, or location"
              placeholder="Search by title, description, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="all">All Items</option>
              <option value="lost">Lost Items</option>
              <option value="found">Found Items</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="claimed">Claimed</option>
              <option value="recovered">Recovered</option>
            </select>

          </div>

          {/* Item Cards */}
          {loading ? (
            <p className="loading" role="status">Loading items...</p>
          ) : loadError ? (
            <div className="error-state" role="alert">
              <p>{loadError}</p>
              <button onClick={loadItems}>Try again</button>
            </div>
          ) : (
            <>
              <div className="item-grid">

                {filteredItems.map((item) => (
                  <div className="item-card" key={item._id}>

                    <span className={`item-type ${item.type}`}>
                      {item.type}
                    </span>

                    <h3>{item.title}</h3>

                    <p>{item.description}</p>

                    <p>📍 {item.location}</p>

                    <p>Category: {item.category}</p>

                    <p>
                      Date:{" "}
                      {new Date(item.date).toLocaleDateString()}
                    </p>

                    <p>
                      Status: <strong>{item.status}</strong>
                    </p>

                    {/* Update Status Button */}
                    {item.status === "open" && (
                      <button
                        onClick={() =>
                          updateStatus(
                            item._id,
                            item.type === "lost"
                              ? "recovered"
                              : "claimed"
                          )
                        }
                      >
                        {item.type === "lost"
                          ? "Mark Recovered"
                          : "Mark Claimed"}
                      </button>
                    )}

                    {/* Delete Button */}
                    <button
                      className="delete-btn"
                      onClick={() => deleteItem(item._id)}
                    >
                      Delete Item
                    </button>

                  </div>
                ))}

              </div>

              {/* Empty State */}
              {filteredItems.length === 0 && (
                <p className="empty">
                  No matching items found.
                </p>
              )}
            </>
          )}

        </main>
      )}

      {/* Report Item Page */}
      {page === "report" && (
        <main className="content">

          <h1>Report an Item</h1>

          <p>
            Provide the details of the lost or found item.
          </p>

          <form
            className="report-form"
            onSubmit={handleSubmit}
          >

            <label htmlFor="item-title">Item Title</label>

            <input
              id="item-title"
              required
              placeholder="Example: Black Wallet"
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value
                })
              }
            />

            <label htmlFor="item-description">Description</label>

            <textarea
              id="item-description"
              required
              placeholder="Describe the item..."
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value
                })
              }
            />

            <label htmlFor="item-type">Item Type</label>

            <select
              id="item-type"
              value={form.type}
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value
                })
              }
            >
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </select>

            <label htmlFor="item-category">Category</label>

            <select
              id="item-category"
              value={form.category}
              onChange={(e) =>
                setForm({
                  ...form,
                  category: e.target.value
                })
              }
            >
              <option>Electronics</option>
              <option>Accessories</option>
              <option>Books</option>
              <option>Documents</option>
              <option>Clothing</option>
              <option>Other</option>
            </select>

            <label htmlFor="item-location">Location</label>

            <input
              id="item-location"
              required
              placeholder="Where was it lost or found?"
              value={form.location}
              onChange={(e) =>
                setForm({
                  ...form,
                  location: e.target.value
                })
              }
            />

            <label htmlFor="item-date">Date</label>

            <input
              id="item-date"
              type="date"
              required
              value={form.date}
              onChange={(e) =>
                setForm({
                  ...form,
                  date: e.target.value
                })
              }
            />

            <button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Report"}
            </button>

          </form>
        </main>
      )}

      {/* Footer */}
      <footer>
        <p>
          © 2026 FindIt | Campus Lost & Found Portal
        </p>
      </footer>

    </div>
  );
}

export default App;
