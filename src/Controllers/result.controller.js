import { Result } from "../Models/result.model.js";
import { Enrollment } from "../Models/enrollment.model.js";
import { AcademicYear } from "../Models/academicYear.model.js";

import { asyncHandler } from "../Utils/asyncHandler.js";
import { apiError } from "../Utils/apiError.js";
import { apiResponse } from "../Utils/apiResponse.js";

const createResult = asyncHandler(async (req, res) => {
  const { academicYear, examType, enrollment, subjects } = req.body;

  if (
    !academicYear ||
    !examType ||
    !enrollment ||
    !Array.isArray(subjects) ||
    subjects.length === 0
  ) {
    throw new apiError(400, "All required fields are missing");
  }

  const year = await AcademicYear.findById(academicYear);

  if (!year) {
    throw new apiError(404, "Academic year not found");
  }

  const studentEnrollment = await Enrollment.findById(enrollment);

  if (!studentEnrollment) {
    throw new apiError(404, "Enrollment not found");
  }

  if (studentEnrollment.academicYear.toString() !== academicYear) {
    throw new apiError(400, "Academic year does not match enrollment");
  }

  const existingResult = await Result.findOne({
    academicYear,
    examType,
    enrollment,
  });

  if (existingResult) {
    throw new apiError(409, "Result already exists");
  }

  const result = await Result.create({
    academicYear,
    examType,
    enrollment,
    subjects,
  });

  return res
    .status(201)
    .json(new apiResponse(201, result, "Result created successfully"));
});

const updateResult = asyncHandler(async (req, res) => {
  const { resultId } = req.params;
  const { subjects } = req.body;

  if (!Array.isArray(subjects) || subjects.length === 0) {
    throw new apiError(400, "Subject marks are required");
  }

  const result = await Result.findById(resultId);

  if (!result) {
    throw new apiError(404, "Result not found");
  }

  if (result.isPublished) {
    throw new apiError(400, "Cannot update a published result");
  }

  result.subjects = subjects;

  await result.save();

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Result updated successfully"));
});

const getResultById = asyncHandler(async (req, res) => {
  const { resultId } = req.params;

  const result = await Result.findById(resultId)
    .populate("academicYear")
    .populate("enrollment")
    .populate("subjects.subject");

  if (!result) {
    throw new apiError(404, "Result not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Result fetched successfully"));
});

const getStudentResults = asyncHandler(async (req, res) => {
  const { enrollmentId } = req.params;

  const results = await Result.find({
    enrollment: enrollmentId,
  })
    .populate("academicYear")
    .populate("subjects.subject")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, results, "Results fetched successfully"));
});

const publishResult = asyncHandler(async (req, res) => {
  const { resultId } = req.params;

  const result = await Result.findById(resultId);

  if (!result) {
    throw new apiError(404, "Result not found");
  }

  if (result.isPublished) {
    throw new apiError(400, "Result already published");
  }

  result.isPublished = true;

  await result.save();

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Result published successfully"));
});

const deleteResult = asyncHandler(async (req, res) => {
  const { resultId } = req.params;

  const result = await Result.findById(resultId);

  if (!result) {
    throw new apiError(404, "Result not found");
  }

  if (result.isPublished) {
    throw new apiError(400, "Cannot delete a published result");
  }

  await result.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Result deleted successfully"));
});

export {
  createResult,
  updateResult,
  getResultById,
  getStudentResults,
  publishResult,
  deleteResult,
};
