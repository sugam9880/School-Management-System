// uploading files to cloudinary directly through front-end: use in front-end

const uploadOnCloudinary = async (file) => {
const formData = new FormData();

formData.append("file", file);
formData.append("upload_preset", "your_upload_preset");

const response = await fetch(
"https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload",
{
method: "POST",
body: formData,
}
);

const data = await response.json();

return data.secure_url;
};

export { uploadOnCloudinary };

// Info about timetable
we have created the timetable controller but i was wondering how would i get that value from front-end like teachingAssignment objectId

ok when the admin clicks to the timetable button,
He will choose course, section and academic year, here what we will do is, we have already assigned the teacher for the subjects in teaching_timetable.controller.js so, we will create another function where according to the section we will find teacherAssignment objectId and passit to the front-end and it will pass it to backend.

## Another Explanation:

### ok ok let me explain myself

in teacherAssignment we are storing teacher,sub,sec,course and academic year.
ok while setting timetable,
the admin will select the course, section and academic year right
on the basis of that we will search those things in teacherAssignment for who is assigned for that course,section and academic year right, then we will get the teacherAssignment object Id of that particular document and we will also give the necesssary info for timetable model and we will send to backend then the timetable is created

# COURSE,SECTION,ACADEMIC YEAR.

#### example: BCA, B, 2083

by selecting all these things we will search = Search Teacher...........
=> We will search which teacher is assigned all these things in teacherAssignment and get the objectId of that doc and send it to backend and timetable is created.
