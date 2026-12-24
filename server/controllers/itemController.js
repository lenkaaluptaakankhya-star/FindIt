
const Item = require("../models/Item");
const mongoose = require("mongoose");

const ITEM_TYPES = ["lost", "found"];
const ITEM_STATUSES = ["open", "claimed", "recovered"];
const MAX_SEARCH_LENGTH = 100;
const CREATE_FIELDS = [
  "title",
  "description",
  "type",
  "category",
  "location",
  "date",
  "imageUrl"
];
const UPDATE_FIELDS = [...CREATE_FIELDS, "status"];

const isRequestObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const pickFields = (source, allowedFields) =>
  Object.fromEntries(
    Object.entries(source).filter(([field]) => allowedFields.includes(field))
  );

const hasUnsupportedFields = (source, allowedFields) =>
  Object.keys(source).some((field) => !allowedFields.includes(field));

const isValidationError = (error) =>
  error.name === "ValidationError" || error.name === "CastError";

const isValidItemId = (id) => mongoose.isObjectIdOrHexString(id);

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// 1. Add a new item
const createItem = async (req, res) => {
  if (!isRequestObject(req.body)) {
    return res.status(400).json({ message: "Request body must be an object." });
  }

  if (hasUnsupportedFields(req.body, CREATE_FIELDS)) {
    return res.status(400).json({ message: "Request contains unsupported fields." });
  }

  try {
    const newItem = await Item.create(pickFields(req.body, CREATE_FIELDS));

    res.status(201).json({
      message: "Item reported successfully!",
      item: newItem
    });
  } catch (error) {
    if (isValidationError(error)) {
      return res.status(400).json({ message: "Item details are invalid or incomplete." });
    }

    console.error("Could not create item:", error);
    return res.status(500).json({ message: "Unable to create item." });
  }
};

// 2. Get all items with optional search and filters
const getItems = async (req, res) => {
  try {
    const { search, type, category, status } = req.query;

    const filter = {};

    if (type !== undefined) {
      if (typeof type !== "string" || !ITEM_TYPES.includes(type)) {
        return res.status(400).json({ message: "Type filter is invalid." });
      }
      filter.type = type;
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({ message: "Category filter is invalid." });
      }
      filter.category = category.trim();
    }

    if (status !== undefined) {
      if (typeof status !== "string" || !ITEM_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Status filter is invalid." });
      }
      filter.status = status;
    }

    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({ message: "Search must be a single text value." });
      }

      if (search.length > MAX_SEARCH_LENGTH) {
        return res.status(400).json({
          message: `Search must be ${MAX_SEARCH_LENGTH} characters or fewer.`
        });
      }

      const literalSearch = escapeRegex(search.trim());
      if (literalSearch) {
        filter.$or = [
          { title: { $regex: literalSearch, $options: "i" } },
          { description: { $regex: literalSearch, $options: "i" } },
          { location: { $regex: literalSearch, $options: "i" } }
        ];
      }
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });

    res.status(200).json(items);
  } catch (error) {
    console.error("Could not retrieve items:", error);
    return res.status(500).json({ message: "Unable to retrieve items." });
  }
};

// 3. Get one item by ID
const getItemById = async (req, res) => {
  if (!isValidItemId(req.params.id)) {
    return res.status(400).json({ message: "Invalid item ID." });
  }

  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json(item);
  } catch (error) {
    console.error("Could not retrieve item:", error);
    return res.status(500).json({ message: "Unable to retrieve item." });
  }
};

// 4. Update item or its status
const updateItem = async (req, res) => {
  if (!isValidItemId(req.params.id)) {
    return res.status(400).json({ message: "Invalid item ID." });
  }

  if (!isRequestObject(req.body)) {
    return res.status(400).json({ message: "Request body must be an object." });
  }

  if (hasUnsupportedFields(req.body, UPDATE_FIELDS)) {
    return res.status(400).json({ message: "Request contains unsupported fields." });
  }

  const updates = pickFields(req.body, UPDATE_FIELDS);
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "At least one item field must be provided." });
  }

  try {
    const item = await Item.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json({
      message: "Item updated successfully!",
      item
    });
  } catch (error) {
    if (isValidationError(error)) {
      return res.status(400).json({ message: "Item update contains invalid data." });
    }

    console.error("Could not update item:", error);
    return res.status(500).json({ message: "Unable to update item." });
  }
};

// 5. Delete an item
const deleteItem = async (req, res) => {
  if (!isValidItemId(req.params.id)) {
    return res.status(400).json({ message: "Invalid item ID." });
  }

  try {
    const item = await Item.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json({ message: "Item deleted successfully!" });
  } catch (error) {
    console.error("Could not delete item:", error);
    return res.status(500).json({ message: "Unable to delete item." });
  }
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem
};
