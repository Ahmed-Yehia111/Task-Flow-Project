const mongoose = require('mongoose');
const Project = require('./src/models/Project');

const generateProjectCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

mongoose.connect('mongodb://localhost:27017/taskflow', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(async () => {
  try {
    // Find projects without code and add one
    const projectsWithoutCode = await Project.find({ code: { $exists: false } });
    console.log(`Found ${projectsWithoutCode.length} projects without code`);

    for (const project of projectsWithoutCode) {
      project.code = generateProjectCode();
      await project.save();
    }

    console.log(`Successfully updated ${projectsWithoutCode.length} projects`);
    mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    mongoose.connection.close();
  }
}).catch((error) => {
  console.error('Connection error:', error.message);
});
