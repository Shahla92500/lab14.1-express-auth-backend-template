const User = require("../models/User");
const jwt = require('jsonwebtoken')

const secret = process.env.JWT_SECRET;
const expiration = '2h'; // Token will be valid for 2 hours


function getAllUsers(req, res) {
  console.log(req.headers)
  res.send("Sending all users...");
}

function getUserById(req, res) {
  res.send(`Data for user: ${req.params.id}`);
}

/**
 * Register New User
 * @param {*} req
 * @param {*} res
 */
async function registerUser(req, res) {
  try {
    // check if user exists
    const dbUser = await User.findOne({ email: req.body.email });

    if (dbUser) {
      return res.status(400).json({ message: "User already exist." });
    }

    //2. Create new user (pre-save hook will hash password)
    const user = await User.create(req.body);
    console.log(user);

    // 3. Exclude password from response
    const { password: _pw, ...userWithoutPassword } = user.toObject();
    // res.status(201).json(user);
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function loginUser(req, res) {
  try {
    const { email, password } = req.body;

     // 1. Find user by email
    const dbUser = await User.findOne({ email: email });
    console.log(dbUser)

    if (!dbUser) { // Check if user doesn't exist
      return res.status(400).json({ message: "Incorrect email or password." });
    }

  // 2. Check password
    const passwordMatched = await dbUser.isCorrectPassword(password);

    if (!passwordMatched) {
      return res.status(400).json({ message: "Incorrect email or password." });
    }

    // 3. Create payload (non-sensitive fields)
    const payload ={
      _id: dbUser._id,
      username: dbUser.username,
      email: dbUser.email
    }

    // Create Token
    const token = jwt.sign({data: payload}, secret, {expiresIn: expiration});

  // 5. Remove password before sending user object
  const { password: _pw, ...userWithoutPassword } = dbUser.toObject();

    res.json({token, user: userWithoutPassword});

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  registerUser,
  loginUser,
};
