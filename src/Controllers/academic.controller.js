import { AcademicYear } from "../models/academicYear.model.js";
import { asyncHandler } from "../Utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../Utils/apiResponse.js";
import mongoose from "mongoose";

const validateDates = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new apiError(400, "Invalid date");
  }

  if (end <= start) {
    throw new apiError(400, "End date must be after start date");
  }

  return { start, end };
};

const validateId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new apiError(400, "Invalid academic year ID");
  }
};

const createAcademicYear = asyncHandler(async (req, res) => {
  const { name, startDate, endDate } = req.body;

  // Check required fields
  if (typeof name !== "string" || !name.trim() || !startDate || !endDate) {
    throw new apiError(400, "Name, start date and end date are required");
  }

  const { start, end } = validateDates(startDate, endDate);

  // Check duplicate name
  const existingYear = await AcademicYear.findOne({
    name: name.trim(),
  });

  if (existingYear) {
    throw new apiError(409, "Academic year with this name already exists");
  }

  // Check overlapping dates
  const overlappingYear = await AcademicYear.findOne({
    startDate: { $lte: end },
    endDate: { $gte: start },
  });

  if (overlappingYear) {
    throw new apiError(409, "Academic year dates overlap with another year");
  }

  // Create document
  const academicYear = await AcademicYear.create({
    name: name.trim(),
    startDate: start,
    endDate: end,
    isCurrent: false,
    isClosed: false,
  });

  return res
    .status(201)
    .json(
      new apiResponse(201, academicYear, "Academic year created successfully")
    );
});
