import { z } from "zod";
import User from "../models/User.js";
import { signToken } from "../utils/token.js";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  careerGoal: z.string().trim().optional()
});

export async function register(req, res, next) {
  try {
    const body = registerSchema.parse(req.body);
    const existingUser = await User.findOne({ email: body.email });

    if (existingUser) {
      return res.status(409).json({
        message: "This email is already registered. Please login or use another email."
      });
    }

    const user = await User.create({
      name: body.name,
      email: body.email,
      password: body.password,
      profile: { careerGoal: body.careerGoal }
    });

    res.status(201).json({
      token: signToken(user),
      user: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = z.object({
      email: z.string().trim().toLowerCase().email(),
      password: z.string().min(1)
    }).parse(req.body);

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      token: signToken(user),
      user: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export function me(req, res) {
  res.json({ user: sanitizeUser(req.user) });
}

export async function updateProfile(req, res, next) {
  try {
    const profileSchema = z.object({
      name: z.string().min(2).optional(),
      profile: z.object({
        phone: z.string().optional(),
        location: z.string().optional(),
        education: z.string().optional(),
        careerGoal: z.string().optional(),
        bio: z.string().optional()
      }).optional()
    });

    const body = profileSchema.parse(req.body);
    if (body.name) req.user.name = body.name;
    if (body.profile) req.user.profile = { ...req.user.profile?.toObject?.(), ...body.profile };
    await req.user.save();

    res.json({ user: sanitizeUser(req.user) });
  } catch (error) {
    next(error);
  }
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profile: user.profile
  };
}
