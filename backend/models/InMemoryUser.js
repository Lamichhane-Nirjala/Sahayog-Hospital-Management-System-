import bcrypt from 'bcryptjs';

/**
 * In-memory user storage for development without MongoDB
 */
class InMemoryUserStore {
  constructor() {
    this.users = [];
    this.currentId = 1;
    this.initializingUsers = true;
    
    // Add default admin user ONLY (critical user)
    this.createUserSync({
      name: 'Admin',
      email: 'admin@gmail.com',
      password: 'admin123',
      role: 'admin',
    });

    this.initializingUsers = false;
  }

  createUserSync({ name, email, password, role = 'patient' }) {
    // Check if user exists - normalize email for comparison
    const normalizedEmail = email.toLowerCase();
    const existingUser = this.users.find((u) => u.email === normalizedEmail);
    if (existingUser) {
      console.log('[INIT] User already exists:', normalizedEmail);
      return existingUser;
    }

    // Hash password synchronously for initialization
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const user = {
      _id: this.currentId++,
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      phone: '',
      instagram: '',
      facebook: '',
      twitter: '',
      linkedin: '',
      isVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(user);
    console.log('[INIT] Created user:', normalizedEmail);
    return user;
  }

  async createUser({ name, email, password, role = 'patient' }) {
    // Check if user exists - normalize email for comparison
    const normalizedEmail = email.toLowerCase();
    const existingUser = this.users.find((u) => u.email === normalizedEmail);
    if (existingUser) {
      console.warn('[WARN] User with email ' + normalizedEmail + ' already exists. Returning existing user.');
      // Return the existing user without password
      const { password: _, ...userWithoutPassword } = existingUser;
      return userWithoutPassword;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = {
      _id: this.currentId++,
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      phone: '',
      instagram: '',
      facebook: '',
      twitter: '',
      linkedin: '',
      isVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(user);
    console.log('[OK] Created user: ' + normalizedEmail);
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async findByEmail(email, includePassword = false) {
    const user = this.users.find((u) => u.email === email.toLowerCase());
    
    if (!user) return null;

    if (includePassword) {
      return user;
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async findById(id, includePassword = false) {
    const user = this.users.find((u) => u._id === id);
    
    if (!user) return null;

    if (includePassword) {
      return user;
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async matchPassword(user, enteredPassword) {
    return await bcrypt.compare(enteredPassword, user.password);
  }

  getAllUsers() {
    return this.users.map(({ password: _, ...user }) => user);
  }

  async updateUser(id, updates) {
    const user = this.users.find((u) => u._id === parseInt(id));
    if (!user) {
      throw new Error('User not found');
    }

    // Update all allowed fields
    if (updates.email) {
      user.email = updates.email.toLowerCase();
    }
    if (updates.name) {
      user.name = updates.name;
    }
    if (updates.phone !== undefined) {
      user.phone = updates.phone;
    }
    if (updates.instagram !== undefined) {
      user.instagram = updates.instagram;
    }
    if (updates.facebook !== undefined) {
      user.facebook = updates.facebook;
    }
    if (updates.twitter !== undefined) {
      user.twitter = updates.twitter;
    }
    if (updates.linkedin !== undefined) {
      user.linkedin = updates.linkedin;
    }
    if (updates.role) {
      user.role = updates.role;
    }
    if (typeof updates.isVerified === 'boolean') {
      user.isVerified = updates.isVerified;
    }
    if (updates.status) {
      user.status = updates.status;
    }

    user.updatedAt = new Date();
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async deleteUser(id) {
    const index = this.users.findIndex((u) => u._id === parseInt(id));
    if (index === -1) {
      throw new Error('User not found');
    }
    const [removed] = this.users.splice(index, 1);
    const { password: _, ...userWithoutPassword } = removed;
    return userWithoutPassword;
  }
}

// Singleton instance
const inMemoryUserStore = new InMemoryUserStore();

export default inMemoryUserStore;
