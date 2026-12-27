import { AcademicYear } from "../models/academicYear.model.js";
import { asyncHandler } from "../Utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../Utils/apiResponse.js";
import mongoose from "mongoose";
import { Course } from "../Models/course.model.js";
import { Class } from "../Models/class.model.js";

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
  });

  return res
    .status(201)
    .json(
      new apiResponse(201, academicYear, "Academic year created successfully")
    );
});

const getAllAcademicYears = asyncHandler(async (req, res) => {
  const academicYears = await AcademicYear.find()
    .select("name startDate endDate isCurrent isClosed")
    .sort({ startDate: -1 });

  return res
    .status(200)
    .json(
      new apiResponse(200, academicYears, "Academic years fetched successfully")
    );
});

const getOneAcademicYearById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  validateId(id);

  const academicYear = await AcademicYear.findById(id);

  if (!academicYear) {
    throw new apiError(404, "Academic year not found");
  }

  return res
    .status(200)
    .json(
      new apiResponse(200, academicYear, "Academic year fetched successfully")
    );
});

const updateAcademicYear = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, startDate, endDate } = req.body;

  validateId(id);

  const academicYear = await AcademicYear.findById(id);

  if (!academicYear) {
    throw new apiError(404, "Academic year not found");
  }

  // Keep existing values if not provided
  const newName = name ?? academicYear.name;
  const newStartDate = startDate ?? academicYear.startDate;
  const newEndDate = endDate ?? academicYear.endDate;

  if (typeof newName !== "string" || !newName.trim()) {
    throw new apiError(400, "Invalid academic year name");
  }

  const { start, end } = validateDates(newStartDate, newEndDate);

  // Check duplicate name, excluding current document
  const existingYear = await AcademicYear.findOne({
    name: newName.trim(),
    _id: { $ne: id },
  });

  if (existingYear) {
    throw new apiError(409, "Academic year name already exists");
  }

  // Check overlapping dates
  const overlappingYear = await AcademicYear.findOne({
    _id: { $ne: id },
    startDate: { $lte: end },
    endDate: { $gte: start },
  });

  if (overlappingYear) {
    throw new apiError(409, "Dates overlap with another academic year");
  }

  // IMPORTANT:
  // Check existing attendance, exam and fee dates here
  // before saving the updated dates.

  academicYear.name = newName.trim();
  academicYear.startDate = start;
  academicYear.endDate = end;

  await academicYear.save({ validateBeforeSave });

  return res
    .status(200)
    .json(
      new apiResponse(200, academicYear, "Academic year updated successfully")
    );
});

const setCurrentAcademicYear = asyncHandler(async (req, res) => {
  const { id } = req.params;

  validateId(id);

  const academicYear = await AcademicYear.findById(id);

  if (!academicYear) {
    throw new apiError(404, "Academic year not found");
  }

  if (academicYear.isCurrent) {
    throw new apiError(400, "This academic year is already current");
  }

  // Remove current status from previous year
  await AcademicYear.updateMany(
    { isCurrent: true },
    { $set: { isCurrent: false } }
  );

  // Set selected year as current
  academicYear.isCurrent = true;

  await academicYear.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        academicYear,
        "Current academic year updated successfully"
      )
    );
});

// other academic functions

const setCourse = asyncHandler(async (req, res) => {
  const { name, courseId } = req.body;
  if (!(name && courseId)) {
    throw new apiError(400, "name and course id are required");
  }

  const createCourse = await Course.create({
    name,
    courseId,
  });
  res.status(201).json(new apiResponse(201, [], "successfully course created"));
});

const getAllCourse = asyncHandler(async (req, res) => {
  const { name, courseId } = req.body;
  if (!(name && courseId)) {
    throw new apiError(400, "name and id is required");
  }
  const getCourse = await Course.find();
  if (!getCourse) {
    throw new apiError(500, "course not found");
  }
  res
    .status(201)
    .json(new apiResponse(201, [], "got all the course successfully"));
});
const getOneSpecificCourse = asyncHandler(async (req, res) => {
  const { name, courseId } = req.body;
  if (!(name && courseId)) {
    throw new apiError(400, "name and id is required");
  }
  const getCourse = await Course.find({
    name,
    courseId: iD,
  });
  if (!getCourse) {
    throw new apiError(500, "course not found");
  }
  res
    .status(201)
    .json(new apiResponse(201, [], "got all the course successfully"));
});
const updateCourse = asyncHandler(async (req, res) => {
  const { courseId, name, newName, newCourseId } = req.body;
  if (!(courseId && name)) {
    throw new apiError(400, "courseId and name are required");
  }
  await Course.findOneAndUpdate(
    {
      courseId,
      name,
    },
    {
      $set: {
        name: newName.trim(),
        courseId: newCourseId,
      },
    }
  );
  return res.status(200).json(new apiResponse(201, [], "updated Successfully"));
});
const deleteCourse = asyncHandler(async (req, res) => {
  const { courseId, name } = req.body;
  if (!courseId) {
    throw new apiError(400, "courseId is required");
  }
  await Course.findOneAndDelete(courseId);
  res.status(200).json(new apiResponse(201, [], "successfully deleted"));
});

const createClass = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) {
    throw new apiError(400, "name is required");
  }
  const creatingClass = Class.create({
    name,
  });
  return res.status(200).json(new apiResponse(201, [], "class created"));
});
const getClass = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) {
    const getAllClass = await Class.find();
    return res
      .status(200)
      .json(new apiResponse(201, getAllClass, "getallclass"));
  } else {
    const getSpecificClass = await Class.find(name);
    return res
      .status(200)
      .json(new apiResponse(201, { getSpecificClass }, "getallclass"));
  }
});
// const deleteClass = asyncHandler(async(req,res)=>{
//   const {name} = 
// })

export {
  createAcademicYear,
  getAllAcademicYears,
  getOneAcademicYearById,
  updateAcademicYear,
  setCurrentAcademicYear,
};

// import { Router } from "express";

// import {
//   createAcademicYear,
//   getAllAcademicYears,
//   getAcademicYearById,
//   updateAcademicYear,
//   getCurrentAcademicYear,
//   setCurrentAcademicYear,
// } from "../controllers/academicYear.controller.js";

// const router = Router();

// router.route("/").post(createAcademicYear).get(getAllAcademicYears);

// router.route("/current").get(getCurrentAcademicYear);

// router.route("/:id").get(getAcademicYearById).patch(updateAcademicYear);

// router.route("/:id/set-current").patch(setCurrentAcademicYear);

// export default router;

// app.use("/api/v1/academic-years", academicYearRouter);
