const mongoose = require('mongoose');
const User = require('../src/models/User');
require('dotenv').config();

async function createAdminUser() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthcare-cybersecurity');
        
        // Check if admin user already exists
        const existingAdmin = await User.findOne({ username: 'admin' });
        if (existingAdmin) {
            console.log('Admin user already exists.');
            return;
        }
        
        // Create admin user
        const adminUser = new User({
            username: 'admin',
            email: 'admin@healthcare-cybersecurity.com',
            password: 'admin123', // Change this in production
            firstName: 'System',
            lastName: 'Administrator',
            role: 'admin',
            department: 'IT',
            permissions: User.getDefaultPermissions('admin'),
            isActive: true
        });
        
        await adminUser.save();
        console.log('Admin user created successfully.');
        console.log('Username: admin');
        console.log('Password: Admin@2024!');
        console.log('⚠️  IMPORTANT: Change the password after first login!');
        
    } catch (error) {
        console.error('Error creating admin user:', error);
    } finally {
        await mongoose.disconnect();
    }
}

createAdminUser();
