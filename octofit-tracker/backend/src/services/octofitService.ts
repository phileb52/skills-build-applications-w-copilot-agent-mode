import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

function notFound(message: string) {
  return Object.assign(new Error(message), { status: 404 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw badRequest('Activity input must be an object');

  const { userId, teamId, type, minutes } = input;
  if (typeof userId !== 'string' || !mongoose.isObjectIdOrHexString(userId)) {
    throw badRequest('A valid userId is required');
  }
  if (typeof teamId !== 'string' || !mongoose.isObjectIdOrHexString(teamId)) {
    throw badRequest('A valid teamId is required');
  }
  if (typeof type !== 'string' || type.trim().length === 0) {
    throw badRequest('An activity type is required');
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw badRequest('Activity minutes must be a positive number');
  }

  const [userExists, teamExists] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!userExists || !teamExists) throw badRequest('Activity user and team must exist');

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw badRequest('Team input must be an object');

  const { name, mascot } = input;
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw badRequest('A team name is required');
  }
  if (typeof mascot !== 'string' || mascot.trim().length === 0) {
    throw badRequest('A team mascot is required');
  }

  let members: string[] = [];
  if (input.members !== undefined) {
    if (!Array.isArray(input.members) || !input.members.every(
      (member): member is string => typeof member === 'string' && mongoose.isObjectIdOrHexString(member),
    )) {
      throw badRequest('Team members must be valid user IDs');
    }

    members = [...new Set(input.members)];
    if (members.length > 0) {
      const existingMembers = await User.countDocuments({ _id: { $in: members } });
      if (existingMembers !== members.length) throw badRequest('Every team member must exist');
    }
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members });
}

export async function getLeaderboard() {
  const entries = await Team.aggregate<{ teamName: string; totalPoints: number }>([
    {
      $lookup: {
        from: Activity.collection.name,
        localField: '_id',
        foreignField: 'team',
        as: 'activities',
      },
    },
    {
      $project: {
        _id: 0,
        teamName: '$name',
        totalPoints: { $sum: '$activities.points' },
      },
    },
    { $sort: { totalPoints: -1, teamName: 1 } },
  ]);
  return entries.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).select('_id fitnessGoal').lean();
  if (!user) throw notFound('User not found');

  const recentActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1 })
    .select('type')
    .lean();
  const focus = user.fitnessGoal.trim() || recentActivity?.type.trim();
  if (!focus) return [];

  const reason = recentActivity
    ? `Matches your ${focus} goal and ${recentActivity.type} activity.`
    : `Matches your ${focus} fitness goal.`;
  const workouts = await Workout.find({ focus }).lean();
  return workouts.map((workout) => ({ ...workout, reason }));
}

export { User };
