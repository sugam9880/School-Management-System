import { asyncHandler } from "../Utils/asyncHandler";
import { apiError } from "../Utils/apiErrors";
import { apiResponse } from "../Utils/apiResponse";
// import { Teacher } from "../Models/teacher.model";
import { Timetable } from "../Models/timetable.model";
import { TeachingAssignment } from "../Models/teachingAssignmentmodel";

//1 assigning the course and subject to the tacher in that section
//2 list all the course/ subject that teacher teaches to which section

//3 updating the course,subject,section for that teacher

//4 Replacing the teacher if the previous teacher leaves the college

// these upper task are assigned by the admin to the teachers

const assignTeacher = asyncHandler(async (req, res) => {
  const { teacher, subject, section, course, academicYear } = req.body;

  if (!teacher || !subject || !section || !course || !academicYear) {
    throw new apiError(400, "All fields are required");
  }

  const existingAssignment = await TeachingAssignment.findOne({
    subject,
    section,
    academicYear,
  });

  if (existingAssignment) {
    throw new apiError(409, "Subject already assigned in this section");
  }

  const assignment = await TeachingAssignment.create({
    teacher,
    subject,
    section,
    course,
    academicYear,
  });

  return res
    .status(201)
    .json(
      new apiResponse(201, { assignment }, "Teacher assigned successfully")
    );
});

const getTeacherAssignments = asyncHandler(async (req, res) => {
  const { teacherId } = req.params;

  const assignments = await TeachingAssignment.find({
    teacher: teacherId,
  })
    .populate("teacher")
    .populate("subject")
    .populate("section")
    .populate("course")
    .populate("academicYear");

  return res
    .status(200)
    .json(
      new apiResponse(200, assignments, "Assignments fetched successfully")
    );
});

// updating the teachers subject,course,section
const updateAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const { subject, section, course } = req.body;

  const assignment = await TeachingAssignment.findById(id);

  if (!assignment) {
    throw new apiError(404, "Assignment not found");
  }

  if (subject !== undefined) {
    assignment.subject = subject;
  }

  if (section !== undefined) {
    assignment.section = section;
  }

  if (course !== undefined) {
    assignment.course = course;
  }

  await assignment.save();

  return res
    .status(200)
    .json(new apiResponse(200, assignment, "Assignment updated successfully"));
});

const replaceTeacher = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { newTeacher } = req.body;

  if (!newTeacher) {
    throw new apiError(400, "New teacher ID is required");
  }

  const assignment = await TeachingAssignment.findById(id);

  if (!assignment) {
    throw new apiError(404, "Assignment not found");
  }

  assignment.teacher = newTeacher;

  await assignment.save();

  return res
    .status(200)
    .json(new apiResponse(200, assignment, "Teacher replaced successfully"));
});

// timetable controllers
const checkConflict = async ({
  teachingAssignment,
  day,
  startTime,
  endTime,
  excludeId,
}) => {
  const assignment = await TeachingAssignment.findById(teachingAssignment);

  if (!assignment) {
    throw new apiError(404, "Teaching assignment not found");
  }

  // Validate time format: HH:mm
  const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
    throw new apiError(400, "Invalid time format");
  }

  if (startTime >= endTime) {
    throw new apiError(400, "End time must be after start time");
  }

  // Find assignments belonging to the same teacher or section
  const assignments = await TeachingAssignment.find({
    academicYear: assignment.academicYear,
    $or: [{ teacher: assignment.teacher }, { section: assignment.section }],
  }).select("_id");

  const assignmentIds = assignments.map((item) => item._id);

  const filter = {
    teachingAssignment: { $in: assignmentIds },
    day,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };

  // Ignore the current timetable when updating
  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  const conflict = await Timetable.findOne(filter);

  if (conflict) {
    throw new apiError(
      409,
      "Teacher or section already has a class at this time"
    );
  }
};

const createTimetable = asyncHandler(async (req, res) => {
  const { teachingAssignment, day, startTime, endTime } = req.body;

  if (!teachingAssignment || !day || !startTime || !endTime) {
    throw new apiError(400, "All fields are required");
  }

  await checkConflict({
    teachingAssignment,
    day,
    startTime,
    endTime,
  });

  const timetable = await Timetable.create({
    teachingAssignment,
    day,
    startTime,
    endTime,
  });

  return res
    .status(201)
    .json(new apiResponse(201, timetable, "Timetable created successfully"));
});

const updateTimetable = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const { teachingAssignment, day, startTime, endTime } = req.body;

  const timetable = await Timetable.findById(id);

  if (!timetable) {
    throw new apiError(404, "Timetable not found");
  }

  if (teachingAssignment !== undefined) {
    timetable.teachingAssignment = teachingAssignment;
  }

  if (day !== undefined) {
    timetable.day = day;
  }

  if (startTime !== undefined) {
    timetable.startTime = startTime;
  }

  if (endTime !== undefined) {
    timetable.endTime = endTime;
  }

  await checkConflict({
    teachingAssignment: timetable.teachingAssignment,
    day: timetable.day,
    startTime: timetable.startTime,
    endTime: timetable.endTime,
    excludeId: timetable._id,
  });

  await timetable.save();

  return res
    .status(200)
    .json(new apiResponse(200, timetable, "Timetable updated successfully"));
});

const getTimetable = asyncHandler(async (req, res) => {
  const timetables = await Timetable.find().populate({
    path: "teachingAssignment",
    populate: [
      { path: "teacher" },
      { path: "subject" },
      { path: "section" },
      { path: "course" },
      { path: "academicYear" },
    ],
  });

  return res
    .status(200)
    .json(new apiResponse(200, timetables, "Timetables fetched successfully"));
});

const getSectionTimetable = asyncHandler(async (req, res) => {
  const { sectionId, academicYearId } = req.params;

  const assignments = await TeachingAssignment.find({
    section: sectionId,
    academicYear: academicYearId,
  }).select("_id");

  const assignmentIds = assignments.map((item) => item._id);

  const timetables = await Timetable.find({
    teachingAssignment: { $in: assignmentIds },
  }).populate({
    path: "teachingAssignment",
    populate: [
      { path: "teacher" },
      { path: "subject" },
      { path: "section" },
      { path: "course" },
      { path: "academicYear" },
    ],
  });

  return res
    .status(200)
    .json(
      new apiResponse(200, timetables, "Section timetable fetched successfully")
    );
});

const getTeacherTimetable = asyncHandler(async (req, res) => {
  const { teacherId, academicYearId } = req.params;

  const assignments = await TeachingAssignment.find({
    teacher: teacherId,
    academicYear: academicYearId,
  }).select("_id");

  const assignmentIds = assignments.map((item) => item._id);

  const timetables = await Timetable.find({
    teachingAssignment: { $in: assignmentIds },
  }).populate({
    path: "teachingAssignment",
    populate: [
      { path: "teacher" },
      { path: "subject" },
      { path: "section" },
      { path: "course" },
      { path: "academicYear" },
    ],
  });

  return res
    .status(200)
    .json(
      new apiResponse(200, timetables, "Teacher timetable fetched successfully")
    );
});

const deleteTimetable = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const timetable = await Timetable.findByIdAndDelete(id);

  if (!timetable) {
    throw new apiError(404, "Timetable not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, null, "Timetable deleted successfully"));
});

export {
  assignTeacher,
  getTeacherAssignments,
  updateAssignment,
  replaceTeacher,
  createTimetable,
  updateTimetable,
  getTimetable,
  getSectionTimetable,
  getTeacherTimetable,
  deleteTimetable,
};
