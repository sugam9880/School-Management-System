import { Assignment } from "../Models/assignment.model.js";
import { TeachingAssignment } from "../Models/teachingAssignment.model.js";

import { asyncHandler } from "../Utils/asyncHandler.js";
import { apiError } from "../Utils/apiError.js";
import { apiResponse } from "../Utils/apiResponse.js";

const checkPermission = (user, teachingAssignment) => {
  if (user.role === "admin") {
    return;
  }

  if (user.role !== "teacher" || !teachingAssignment.teacher.equals(user._id)) {
    throw new apiError(403, "Permission denied");
  }
};

const createAssignment = asyncHandler(async (req, res) => {
  const {
    teachingAssignment,
    title,
    description,
    fileUrl,
    dueDate,
    fullMarks,
  } = req.body;

  if (!teachingAssignment || !title || !dueDate) {
    throw new apiError(
      400,
      "Teaching assignment, title and due date are required"
    );
  }

  const teaching = await TeachingAssignment.findById(teachingAssignment);

  if (!teaching) {
    throw new apiError(404, "Teaching assignment not found");
  }

  checkPermission(req.user, teaching);

  const assignment = await Assignment.create({
    teachingAssignment: teaching._id,
    title,
    description,
    fileUrl,
    dueDate,
    fullMarks,
  });

  return res
    .status(201)
    .json(new apiResponse(201, assignment, "Assignment created successfully"));
});

const updateAssignment = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;

  const { title, description, fileUrl, dueDate, fullMarks } = req.body;

  const assignment = await Assignment.findById(assignmentId);

  if (!assignment) {
    throw new apiError(404, "Assignment not found");
  }

  const teaching = await TeachingAssignment.findById(
    assignment.teachingAssignment
  );

  if (!teaching) {
    throw new apiError(404, "Teaching assignment not found");
  }

  checkPermission(req.user, teaching);

  if (title !== undefined) assignment.title = title;
  if (description !== undefined) assignment.description = description;
  if (fileUrl !== undefined) assignment.fileUrl = fileUrl;
  if (dueDate !== undefined) assignment.dueDate = dueDate;
  if (fullMarks !== undefined) assignment.fullMarks = fullMarks;

  await assignment.save();

  return res
    .status(200)
    .json(new apiResponse(200, assignment, "Assignment updated successfully"));
});

const deleteAssignment = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;

  const assignment = await Assignment.findById(assignmentId);

  if (!assignment) {
    throw new apiError(404, "Assignment not found");
  }

  const teaching = await TeachingAssignment.findById(
    assignment.teachingAssignment
  );

  if (!teaching) {
    throw new apiError(404, "Teaching assignment not found");
  }

  checkPermission(req.user, teaching);

  await Assignment.findByIdAndDelete(assignmentId);

  return res
    .status(200)
    .json(new apiResponse(200, null, "Assignment deleted successfully"));
});

export { createAssignment, updateAssignment, deleteAssignment };
