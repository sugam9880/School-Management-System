import { Attendance } from "../Models/attendance.model.js";
import { Enrollment } from "../Models/enrollment.model.js";
import { TeachingAssignment } from "../models/teachingAssignment.model.js";

import { asyncHandler } from "../Utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../Utils/apiResponse.js";

const checkPermission = (user, assignment) => {
  if (user.role === "admin") {
    return;
  }

  if (user.role !== "teacher" || !assignment.teacher.equals(user._id)) {
    throw new apiError(403, "Permission denied");
  }
};

const markAttendance = asyncHandler(async (req, res) => {
  const { teachingAssignment, date, attendance } = req.body;

  if (
    !teachingAssignment ||
    !date ||
    !Array.isArray(attendance) ||
    attendance.length === 0
  ) {
    throw new apiError(400, "All fields are required");
  }

  // Find the teaching assignment
  const assignment = await TeachingAssignment.findById(teachingAssignment);

  if (!assignment) {
    throw new apiError(404, "Teaching assignment not found");
  }

  // Check admin or assigned teacher
  checkPermission(req.user, assignment);

  const records = [];

  // Validate each student's enrollment
  for (const student of attendance) {
    const enrollment = await Enrollment.findOne({
      _id: student.enrollment,
      section: assignment.section,
      course: assignment.course,
      academicYear: assignment.academicYear,
    });

    if (!enrollment) {
      throw new apiError(400, "Student is not enrolled in this class");
    }

    records.push({
      enrollment: enrollment._id,
      teachingAssignment: assignment._id,
      date,
      status: student.status,
      remarks: student.remarks,
      markedBy: req.user._id,
    });
  }

  const result = await Attendance.insertMany(records);

  return res
    .status(201)
    .json(new apiResponse(201, result, "Attendance marked successfully"));
});
// this is how the front-end should send the data

// {
//     teachingAssignment: "assignment123",
//     date: "2027-01-01",

//     attendance: [
//         {
//             enrollment: "enrollment101",
//             status: "present"
//         },
//         {
//             enrollment: "enrollment102",
//             status: "absent"
//         },
//         {
//             enrollment: "enrollment103",
//             status: "late",
//             remarks: "Arrived late"
//         }
//     ]
// }

// example on how the data gets stored in db:
// {
//     enrollment: "enrollment101",
//     teachingAssignment: "assignment123",
//     date: "2027-01-01T00:00:00.000Z",
//     status: "present",
//     markedBy: "teacher123"
// }

const updateAttendance = asyncHandler(async (req, res) => {
  const { attendanceId } = req.params;
  const { status, remarks } = req.body;

  const attendance = await Attendance.findById(attendanceId);

  if (!attendance) {
    throw new apiError(404, "Attendance not found");
  }

  const assignment = await TeachingAssignment.findById(
    attendance.teachingAssignment
  );

  if (!assignment) {
    throw new apiError(404, "Teaching assignment not found");
  }

  checkPermission(req.user, assignment);

  if (status !== undefined) {
    attendance.status = status;
  }

  if (remarks !== undefined) {
    attendance.remarks = remarks;
  }

  attendance.markedBy = req.user._id;

  await attendance.save();

  return res
    .status(200)
    .json(new apiResponse(200, attendance, "Attendance updated successfully"));
});

// for updating what we should send in the body:

// {
//     status: "present",
//     remarks: "Corrected attendance"
// }

const deleteAttendance = asyncHandler(async (req, res) => {
  const { attendanceId } = req.params;

  const attendance = await Attendance.findById(attendanceId);

  if (!attendance) {
    throw new apiError(404, "Attendance not found");
  }

  const assignment = await TeachingAssignment.findById(
    attendance.teachingAssignment
  );

  if (!assignment) {
    throw new apiError(404, "Teaching assignment not found");
  }

  checkPermission(req.user, assignment);

  await Attendance.findByIdAndDelete(attendanceId);

  return res
    .status(200)
    .json(new apiResponse(200, null, "Attendance deleted successfully"));
});

const getAttendance = asyncHandler(async (req, res) => {
  const { sectionId, academicYearId } = req.params;

  const { date } = req.query;

  if (!date) {
    throw new apiError(400, "Date is required");
  }

  const selectedDate = new Date(date);

  if (Number.isNaN(selectedDate.getTime())) {
    throw new apiError(400, "Invalid date");
  }

  selectedDate.setUTCHours(0, 0, 0, 0);

  const filter = {
    section: sectionId,
    academicYear: academicYearId,
  };

  // Teachers can only see their own subjects
  if (req.user.role === "teacher") {
    filter.teacher = req.user._id;
  } else if (req.user.role !== "admin") {
    throw new apiError(403, "Permission denied");
  }

  const assignments = await TeachingAssignment.find(filter);

  const assignmentIds = assignments.map((assignment) => assignment._id);

  const attendance = await Attendance.find({
    teachingAssignment: { $in: assignmentIds },
    date: selectedDate,
  })
    .populate({
      path: "enrollment",
      populate: {
        path: "student",
      },
    })
    .populate({
      path: "teachingAssignment",
      populate: [
        { path: "teacher", select: "fullName" },
        { path: "subject" },
        { path: "section" },
        { path: "course" },
        { path: "academicYear" },
      ],
    })
    .populate("markedBy", "fullName");

  return res
    .status(200)
    .json(new apiResponse(200, attendance, "Attendance fetched successfully"));
});

const getSubjectAttendance = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;
  const { date } = req.query;

  if (!date) {
    throw new apiError(400, "Date is required");
  }

  const assignment = await TeachingAssignment.findById(assignmentId);

  if (!assignment) {
    throw new apiError(404, "Teaching assignment not found");
  }

  checkPermission(req.user, assignment);

  const selectedDate = new Date(date);

  if (Number.isNaN(selectedDate.getTime())) {
    throw new apiError(400, "Invalid date");
  }

  selectedDate.setUTCHours(0, 0, 0, 0);

  const attendance = await Attendance.find({
    teachingAssignment: assignmentId,
    date: selectedDate,
  })
    .populate({
      path: "enrollment",
      populate: {
        path: "student",
      },
    })
    .populate("markedBy", "fullName");

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        attendance,
        "Subject attendance fetched successfully"
      )
    );
});

export {
  markAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendance,
  getSubjectAttendance,
};

// import { Router } from "express";

// import {
//   markAttendance,
//   updateAttendance,
//   deleteAttendance,
//   getAttendance,
//   getSubjectAttendance,
// } from "../controllers/attendance.controller.js";

// const router = Router();

// router.route("/mark").post(markAttendance);

// router.route("/section/:sectionId/year/:academicYearId").get(getAttendance);

// router.route("/subject/:assignmentId").get(getSubjectAttendance);

// router.route("/:attendanceId").patch(updateAttendance).delete(deleteAttendance);

// export default router;
