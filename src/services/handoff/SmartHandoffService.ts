import { Task, User, Group } from '../../types';
import { locationService } from '../location/LocationService';

export interface MemberDistanceResult {
  user: User;
  distanceMeters: number;
  formattedDistance: string;
  isClosest: boolean;
  isAssignee: boolean;
  speedType: 'stationary' | 'walking' | 'transport';
}

export interface HandoffRecommendation {
  taskId: string;
  taskTitle: string;
  locationName: string;
  currentAssignee: User | null;
  closestMember: User;
  closestDistanceMeters: number;
  formattedClosestDistance: string;
  savingsMeters?: number;
  memberDistances: MemberDistanceResult[];
  shouldHandoff: boolean;
}

class SmartHandoffService {
  // Evaluate handoff recommendation for a specific task against users in group
  public evaluateTaskHandoff(
    task: Task,
    users: User[],
    _group?: Group
  ): HandoffRecommendation | null {
    // Only calculate for users who have location sharing enabled
    const eligibleUsers = users.filter(
      (u) => u.isOnline && u.privacy.locationSharing && u.privacy.smartHandoffEnabled
    );

    if (eligibleUsers.length === 0) return null;

    const results: MemberDistanceResult[] = eligibleUsers.map((user) => {
      const distance = locationService.calculateDistance(user.coords, task.coords);
      return {
        user,
        distanceMeters: distance,
        formattedDistance: locationService.formatDistance(distance),
        isClosest: false,
        isAssignee: user.id === task.assigneeId,
        speedType: locationService.getSpeedType(user.speedKmH),
      };
    });

    results.sort((a, b) => a.distanceMeters - b.distanceMeters);

    if (results.length > 0) {
      results[0].isClosest = true;
    }

    const closest = results[0];
    const currentAssigneeUser = users.find((u) => u.id === task.assigneeId) || null;
    const currentAssigneeResult = results.find((r) => r.user.id === task.assigneeId);

    // Handoff is recommended if closest is NOT the current assignee and is substantially closer (e.g. at least 200m or 40% closer)
    const shouldHandoff =
      Boolean(closest) &&
      closest.user.id !== task.assigneeId &&
      (!currentAssigneeResult || currentAssigneeResult.distanceMeters - closest.distanceMeters > 150);

    const savingsMeters =
      currentAssigneeResult && shouldHandoff
        ? currentAssigneeResult.distanceMeters - closest.distanceMeters
        : undefined;

    return {
      taskId: task.id,
      taskTitle: task.title,
      locationName: task.locationName,
      currentAssignee: currentAssigneeUser,
      closestMember: closest.user,
      closestDistanceMeters: closest.distanceMeters,
      formattedClosestDistance: closest.formattedDistance,
      savingsMeters,
      memberDistances: results,
      shouldHandoff,
    };
  }

  // Scan all active tasks in a group to find all candidate handoffs
  public scanAllHandoffs(tasks: Task[], users: User[], groups: Group[]): HandoffRecommendation[] {
    const recommendations: HandoffRecommendation[] = [];

    const activeTasks = tasks.filter((t) => t.status === 'TODO' || t.status === 'ACTIVE');

    for (const task of activeTasks) {
      const taskGroup = groups.find((g) => g.id === task.groupId);
      // Filter users who belong to the group or all eligible users
      const groupUsers = taskGroup
        ? users.filter((u) => taskGroup.members.some((m) => m.userId === u.id))
        : users;

      const rec = this.evaluateTaskHandoff(task, groupUsers, taskGroup);
      if (rec && rec.shouldHandoff) {
        recommendations.push(rec);
      }
    }

    return recommendations;
  }
}

export const smartHandoffService = new SmartHandoffService();
