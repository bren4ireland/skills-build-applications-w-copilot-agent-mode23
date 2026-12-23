import { Activity, Team, User, Workout } from '../models/index.js';

const objectIdPattern = /^[a-f\d]{24}$/i;

export async function listActivities() {
  return Activity.find().lean();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw badRequest('Activity details are required');

  const { userId, teamId, type, minutes } = input;
  if (typeof userId !== 'string' || !objectIdPattern.test(userId)) {
    throw badRequest('A valid userId is required');
  }
  if (typeof teamId !== 'string' || !objectIdPattern.test(teamId)) {
    throw badRequest('A valid teamId is required');
  }
  if (typeof type !== 'string' || !type.trim()) {
    throw badRequest('An activity type is required');
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw badRequest('Activity minutes must be a positive number');
  }

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) {
    throw Object.assign(new Error('The specified user or team does not exist'), { status: 404 });
  }

  return Activity.create({
    user: user._id,
    team: team._id,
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
  if (!isRecord(input)) throw badRequest('Team details are required');

  const { name, mascot } = input;
  if (typeof name !== 'string' || !name.trim()) throw badRequest('A team name is required');
  if (typeof mascot !== 'string' || !mascot.trim()) throw badRequest('A team mascot is required');

  const members = input.members ?? [];
  if (!Array.isArray(members) || !members.every((member) => typeof member === 'string' && objectIdPattern.test(member))) {
    throw badRequest('Team members must be valid user IDs');
  }

  const memberIds = [...new Set(members)];
  const existingMembers = await User.find({ _id: { $in: memberIds } }).select('_id').lean();
  if (existingMembers.length !== memberIds.length) {
    throw Object.assign(new Error('One or more team members do not exist'), { status: 404 });
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members: memberIds });
}

export async function getLeaderboard() {
  const teams = await Team.aggregate([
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
  return teams.map((team, index) => ({ ...team, rank: index + 1 }));
}

function focusForActivity(type: string) {
  const normalizedType = type.trim().toLowerCase();
  if (['run', 'running', 'cycle', 'cycling', 'walk', 'walking', 'swim', 'swimming'].includes(normalizedType)) {
    return 'endurance';
  }
  if (['strength', 'weights', 'weightlifting', 'lifting'].includes(normalizedType)) return 'strength';
  return normalizedType;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) {
    throw Object.assign(new Error('No user was found for that email'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const preferredFocus = recentActivity ? focusForActivity(recentActivity.type) : user.fitnessGoal.toLowerCase();
  const workouts = await Workout.find().lean();
  workouts.sort((left, right) => {
    const focusOrder = Number(right.focus.toLowerCase() === preferredFocus) - Number(left.focus.toLowerCase() === preferredFocus);
    return focusOrder || left.title.localeCompare(right.title);
  });

  return workouts.map((workout) => ({
    ...workout,
    reason: workout.focus.toLowerCase() === preferredFocus
      ? recentActivity
        ? `Recommended based on your recent ${recentActivity.type} activity.`
        : `Recommended for your ${user.fitnessGoal} fitness goal.`
      : `Suggested as an alternative to your ${preferredFocus} focus.`,
  }));
}

export { User };
