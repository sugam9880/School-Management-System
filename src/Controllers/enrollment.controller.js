import { apiError } from "../Utils/apiErrors.js";
import { apiResponse } from "../Utils/apiResponse.js";
import { asyncHandler } from "../Utils/asyncHandler.js";

import { Enrollment } from "../Models/enrollment.model.js";
import { Student } from "../Models/student.model.js";
import { Course } from "../Models/course.model.js";
import { AcademicYear } from "../Models/academicYear.model.js";
import { Section } from "../Models/section.model.js";

import mongoose from "mongoose";

// const createEnrollment = asyncHandler(async (req, res) => {
//   const {
//     student,
//     academicYear,
//     course,
//     personalDetails,
//     permanentAddress,
//     temporaryAddress,
//     parents,
//     localGuardian,
//     emergencyContact,
//     previousEducation,
//     documents,
//     enrollmentDetails,
//   } = req.body;

//   // 1. Check required fields
//   if (
//     !student ||
//     !academicYear ||
//     !course ||
//     !personalDetails?.fullName ||
//     !personalDetails?.dateOfBirth ||
//     !personalDetails?.gender ||
//     !personalDetails?.phone ||
//     !personalDetails?.photo ||
//     !permanentAddress?.district ||
//     !permanentAddress?.municipality ||
//     permanentAddress?.ward == null ||
//     !enrollmentDetails?.admissionNo ||
//     !enrollmentDetails?.admissionDate ||
//     !enrollmentDetails?.classOrSemester ||
//     !enrollmentDetails?.admissionType
//   ) {
//     throw new apiError(400, "Required enrollment information is missing");
//   }

//   // 2. Validate MongoDB IDs
//   if (
//     !mongoose.isValidObjectId(student) ||
//     !mongoose.isValidObjectId(academicYear) ||
//     !mongoose.isValidObjectId(course)
//   ) {
//     throw new apiError(400, "Invalid ID provided");
//   }

//   // 3. Check whether referenced documents exist
//   const [studentExists, yearExists, courseExists] = await Promise.all([
//     Student.findById(student),
//     AcademicYear.findById(academicYear),
//     Course.findById(course),
//   ]);

//   if (!studentExists) {
//     throw new apiError(404, "Student not found");
//   }

//   if (!yearExists) {
//     throw new apiError(404, "Academic year not found");
//   }

//   if (!courseExists) {
//     throw new apiError(404, "Course not found");
//   }

//   if (yearExists.isClosed) {
//     throw new apiError(400, "Academic year is closed");
//   }

//   // 4. Check existing enrollment
//   const existingEnrollment = await Enrollment.findOne({
//     student,
//     academicYear,
//     course,
//     isDeleted: false,
//   });

//   if (existingEnrollment) {
//     throw new apiError(
//       409,
//       "Student is already enrolled in this course for this academic year"
//     );
//   }

//   // 5. Check admission number
//   const existingAdmission = await Enrollment.findOne({
//     "enrollmentDetails.admissionNo": enrollmentDetails.admissionNo,
//   });

//   if (existingAdmission) {
//     throw new apiError(409, "Admission number already exists");
//   }

//   // 6. Check roll number within the class
//   if (enrollmentDetails.rollNo != null) {
//     const existingRoll = await Enrollment.findOne({
//       academicYear,
//       course,
//       "enrollmentDetails.classOrSemester": enrollmentDetails.classOrSemester,
//       "enrollmentDetails.section": enrollmentDetails.section,
//       "enrollmentDetails.rollNo": enrollmentDetails.rollNo,
//       isDeleted: false,
//     });

//     if (existingRoll) {
//       throw new apiError(409, "Roll number already exists in this class");
//     }
//   }

//   // 7. Create enrollment
//   const enrollment = await Enrollment.create({
//     student,
//     academicYear,
//     course,
//     personalDetails,
//     permanentAddress,
//     temporaryAddress,
//     parents,
//     localGuardian,
//     emergencyContact,
//     previousEducation,
//     documents,

//     enrollmentDetails: {
//       classOrSemester: enrollmentDetails.classOrSemester,
//       section: enrollmentDetails.section,
//       rollNo: enrollmentDetails.rollNo,
//       admissionNo: enrollmentDetails.admissionNo,
//       admissionDate: enrollmentDetails.admissionDate,
//       admissionType: enrollmentDetails.admissionType,
//       hostelRequired: enrollmentDetails.hostelRequired,
//       transportRequired: enrollmentDetails.transportRequired,
//       extracurricularInterests: enrollmentDetails.extracurricularInterests,
//       status: "active",
//     },

//     isDeleted: false,
//   });

//   return res
//     .status(201)
//     .json(new apiResponse(201, enrollment, "Student enrolled successfully"));
// });

const createEnrollment = asyncHandler(async (req, res) => {
  const {
    student,
    section,
    academicYear,
    courseId,
    rollNo,
    admissionNo,
    admissionDate,
    admissionType,
    scholarshipProof,
    hostelRequired,
    transportRequired,
    guardianDeclaration,
    declarationAccepted,
  } = req.body;

  if (!student || !section || !academicYear || !rollNo || !admissionNo) {
    throw new apiError(400, "Required fields are missing");
  }

  const studentExists = await Student.findById(student);

  if (!studentExists) {
    throw new apiError(404, "Student not found");
  }

  const sectionExists = await Section.findById(section);

  if (!sectionExists) {
    throw new apiError(404, "Section not found");
  }

  const yearExists = await AcademicYear.findById(academicYear);

  if (!yearExists) {
    throw new apiError(404, "Academic year not found");
  }

  const existingEnrollment = await Enrollment.findOne({
    student,
    academicYear,
  });

  if (existingEnrollment) {
    throw new apiError(
      409,
      "Student is already enrolled in this academic year"
    );
  }

  const existingRollNo = await Enrollment.findOne({
    section,
    academicYear,
    rollNo,
  });

  if (existingRollNo) {
    throw new apiError(409, "Roll number already exists");
  }

  const enrollment = await Enrollment.create({
    student,
    section,
    courseId,
    academicYear,
    rollNo,
    admissionNo,
    admissionDate,
    admissionType,
    scholarshipProof,
    hostelRequired,
    transportRequired,
    guardianDeclaration,
    declarationAccepted,
  });

  return res
    .status(201)
    .json(new apiRes(201, enrollment, "Student enrolled successfully"));
});

const getAllEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({
    isArchived: false,
  })
    .populate("student")
    .populate({
      path: "section",
      populate: {
        path: "course",
      },
    })
    .populate("academicYear");

  return res
    .status(200)
    .json(new apiRes(200, enrollments, "Enrollments fetched successfully"));
});

const getEnrollmentsByCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  if (!courseId) {
    throw new apiError(400, "courseId is required");
  }
  const enrollments = await Enrollment.find({
    courseId,
  })
    .populate("student")
    .populate("academicYear")
    .populate("section");

  return res
    .status(200)
    .json(
      new apiRes(
        200,
        { enrollments },
        "Course enrollments fetched successfully"
      )
    );
});

const getEnrollmentByrollNo = asyncHandler(async (req, res) => {
  const { rollNo } = req.params;
  if (!rollNo) {
    throw new apiError(400, "rollno is required");
  }
  const enrollment = await Enrollment.findOne({
    rollNo,
  })
    .populate("student")
    .populate("academicYear")
    .populate("section");

  if (!enrollment) {
    throw new apiError(404, "Enrollment not found");
  }

  return res
    .status(200)
    .json(new apiRes(200, { enrollment }, "Enrollment fetched successfully"));
});

const updateEnrollment = asyncHandler(async (req, res) => {
  const { rollNo } = req.params;
  if (!rollNo) {
    throw new apiError(400, "rollno is required");
  }
  const enrollment = await Enrollment.find({
    rollNo,
  });

  if (!enrollment) {
    throw new apiError(404, "Enrollment not found");
  }

  const allowedFields = [
    "rollNo",
    "admissionType",
    "scholarshipProof",
    "status",
    "hostelRequired",
    "transportRequired",
    "extracurricularInterests",
    "guardianDeclaration",
    "declarationAccepted",
    "isArchived",
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      enrollment[field] = req.body[field];
    }
  }

  await enrollment.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new apiRes(200, enrollment, "Enrollment updated successfully"));
});

const deleteEnrollment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const enrollment = await Enrollment.findOneAndUpdate(
    {
      _id: id,
      isArchived: false,
    },
    {
      isArchived: true,
      archivedAt: new Date(),
    },
    {
      new: true,
    }
  );

  if (!enrollment) {
    throw new apiError(404, "Enrollment not found");
  }

  return res
    .status(200)
    .json(new apiRes(200, enrollment, "Enrollment archived successfully"));
});

export {
  createEnrollment,
  getAllEnrollments,
  getEnrollmentsByCourse,
  getEnrollmentByrollNo,
  updateEnrollment,
  deleteEnrollment,
};
