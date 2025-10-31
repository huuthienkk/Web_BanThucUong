const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

const fixPasswords = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/douongdb');
    
    console.log('🔧 Fixing user passwords...\n');

    const usersToFix = [
      {
        email: 'admin@douong.com',
        password: 'admin123',
        name: 'Quản Trị Viên',
        role: 'admin',
        phone: '0909123456',
        address: '123 Đường ABC, TP.HCM'
      },
      {
        email: 'staff@douong.com',
        password: 'staff123', 
        name: 'Nhân Viên',
        role: 'staff',
        phone: '0909123457',
        address: '456 Đường XYZ, TP.HCM'
      },
      {
        email: 'user@gmail.com',
        password: 'user123',
        name: 'Người Dùng',
        role: 'user',
        phone: '0909123458',
        address: '789 Đường User, TP.HCM'
      }
    ];

    for (const userData of usersToFix) {
      // Tìm user hiện tại
      let user = await User.findOne({ email: userData.email });
      
      if (user) {
        // Cập nhật password với hash đúng
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        user.password = hashedPassword;
        user.name = userData.name;
        user.role = userData.role;
        user.phone = userData.phone;
        user.address = userData.address;
        
        await user.save();
        console.log(`✅ Đã sửa: ${userData.email}`);
        console.log(`   Mật khẩu mới: ${userData.password}`);
        console.log(`   Role: ${userData.role}`);
      } else {
        // Tạo user mới nếu chưa tồn tại
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        user = new User({
          name: userData.name,
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          phone: userData.phone,
          address: userData.address
        });
        
        await user.save();
        console.log(`✅ Đã tạo: ${userData.email}`);
        console.log(`   Mật khẩu: ${userData.password}`);
        console.log(`   Role: ${userData.role}`);
      }
      console.log('---');
    }

    console.log('\n🎉 Đã sửa xong tất cả tài khoản!');
    console.log('\n📧 Tài khoản để test:');
    console.log('   👑 Admin: admin@douong.com / admin123');
    console.log('   👨‍💼 Staff: staff@douong.com / staff123');
    console.log('   👤 User: user@gmail.com / user123');

  } catch (error) {
    console.error('❌ Lỗi khi sửa passwords:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔚 Đã đóng kết nối database');
  }
};

fixPasswords();