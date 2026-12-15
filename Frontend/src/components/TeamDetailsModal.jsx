import React, { useState } from "react";
import {
  X,
  Users,
  FolderKanban,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import Modal from "./ui/Modal";
import StatusBadge from "./ui/StatusBadge";

const TeamDetailsModal = ({ isOpen, onClose, team }) => {
  const [activeTab, setActiveTab] = useState("overview");

  if (!isOpen || !team) return null;

  const tabs = [
    { id: "overview", label: "Overview", icon: <Users size={16} /> },
    { id: "members", label: "Members", icon: <Users size={16} /> },
    { id: "projects", label: "Projects", icon: <FolderKanban size={16} /> },
    { id: "performance", label: "Performance", icon: <BarChart3 size={16} /> },
    { id: "activity", label: "Activity", icon: <Clock size={16} /> },
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase">
            Team Name
          </p>
          <p className="text-sm text-gray-900 mt-1">{team.name || "N/A"}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase">
            Department
          </p>
          <p className="text-sm text-gray-900 mt-1">
            {team.department?.name || "N/A"}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase">
            Team Lead
          </p>
          <p className="text-sm text-gray-900 mt-1">
            {team.teamLead?.user?.name || "Not Assigned"}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase">
            Members Count
          </p>
          <p className="text-sm text-gray-900 mt-1">
            {team.members?.length || 0}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase">
            Projects Count
          </p>
          <p className="text-sm text-gray-900 mt-1">
            {team.projects?.length || 0}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase">
            Created Date
          </p>
          <p className="text-sm text-gray-900 mt-1">
            {team.createdAt
              ? new Date(team.createdAt).toLocaleDateString()
              : "N/A"}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase">Status</p>
          <div className="mt-1">
            <StatusBadge status={team.status || "Active"} />
          </div>
        </div>
      </div>

      {team.description && (
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase mb-1">
            Description
          </p>
          <p className="text-sm text-gray-700">{team.description}</p>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-blue-600 mb-1">
            <CheckCircle size={16} />
            <span className="text-xs font-medium">Completed Tasks</span>
          </div>
          <p className="text-2xl font-bold text-blue-700">-</p>
        </div>
        <div className="bg-amber-50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-amber-600 mb-1">
            <Clock size={16} />
            <span className="text-xs font-medium">Pending Tasks</span>
          </div>
          <p className="text-2xl font-bold text-amber-700">-</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-green-600 mb-1">
            <TrendingUp size={16} />
            <span className="text-xs font-medium">Productivity</span>
          </div>
          <p className="text-2xl font-bold text-green-700">-</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-purple-600 mb-1">
            <Users size={16} />
            <span className="text-xs font-medium">Avg Attendance</span>
          </div>
          <p className="text-2xl font-bold text-purple-700">-</p>
        </div>
      </div>
    </div>
  );

  const renderMembers = () => (
    <div className="space-y-4">
      {team.members?.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Employee ID
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Employee Name
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Role
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Department
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {team.members.map((member, idx) => (
                <tr key={idx} className="border-b border-gray-100">
                  <td className="py-3 px-4 text-sm font-mono text-gray-600">
                    {member.employeeId || member.user?.employeeId || "N/A"}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-medium overflow-hidden border border-primary-100">
                        {member.user?.avatar ? (
                          <img
                            src={member.user.avatar}
                            alt={member.user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          member.user?.name?.charAt(0)?.toUpperCase() || "?"
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {member.user?.name || "Unknown"}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700">
                    {member.position || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700">
                    {member.department?.name || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700">
                    {member.user?.email || "N/A"}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={member.status || "Active"} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <Users size={48} className="mx-auto mb-4 text-gray-300" />
          <p>No members assigned to this team</p>
        </div>
      )}
    </div>
  );

  const renderProjects = () => (
    <div className="space-y-4">
      {team.projects?.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Project ID
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Project Name
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Client
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Deadline
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Completion
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {team.projects.map((project, idx) => (
                <tr key={idx} className="border-b border-gray-100">
                  <td className="py-3 px-4 text-sm font-mono text-gray-600">
                    {project.projectId || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-sm font-medium text-gray-900">
                    {project.name || project.title || "Unknown"}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700">
                    {project.client?.name || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700">
                    {project.deadline
                      ? new Date(project.deadline).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden min-w-[60px]">
                        <div
                          className="h-full bg-blue-600"
                          style={{ width: `${project.progress || 0}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-medium text-gray-600">
                        {project.progress || 0}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge
                      status={project.status || "Active"}
                      size="sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FolderKanban size={48} className="mx-auto mb-4 text-gray-300" />
          <p>No projects assigned to this team</p>
        </div>
      )}
    </div>
  );

  const renderPerformance = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <CheckCircle size={24} className="mx-auto mb-2 text-green-600" />
          <p className="text-2xl font-bold text-green-700">-</p>
          <p className="text-xs text-green-600">Completed Tasks</p>
        </div>
        <div className="bg-amber-50 rounded-lg p-4 text-center">
          <Clock size={24} className="mx-auto mb-2 text-amber-600" />
          <p className="text-2xl font-bold text-amber-700">-</p>
          <p className="text-xs text-amber-600">Pending Tasks</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 text-center">
          <AlertCircle size={24} className="mx-auto mb-2 text-red-600" />
          <p className="text-2xl font-bold text-red-700">-</p>
          <p className="text-xs text-red-600">Late Tasks</p>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-sm font-medium text-gray-900 mb-4">
          Performance Metrics
        </h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Task Completion Rate</span>
              <span className="font-medium">--%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: "0%" }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Average Attendance</span>
              <span className="font-medium">--%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{ width: "0%" }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Leave Rate</span>
              <span className="font-medium">--%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-amber-600 h-2 rounded-full"
                style={{ width: "0%" }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center py-8 text-gray-500">
        <BarChart3 size={48} className="mx-auto mb-4 text-gray-300" />
        <p>Detailed analytics coming soon</p>
      </div>
    </div>
  );

  const renderActivity = () => (
    <div className="space-y-6">
      <div className="relative pl-6 border-l-2 border-gray-100 space-y-8">
        {team.createdAt && (
          <div className="relative">
            <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-blue-500 border-4 border-white shadow-sm"></div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Team Created
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {new Date(team.createdAt).toLocaleString()} by{" "}
                {team.createdBy?.name || "System"}
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Team "{team.name}" was established in {team.department?.name}{" "}
                department.
              </p>
            </div>
          </div>
        )}

        {team.teamLead && (
          <div className="relative">
            <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-indigo-500 border-4 border-white shadow-sm"></div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Lead Assigned
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Primary responsibility assigned
              </p>
              <p className="text-sm text-gray-600 mt-2">
                <span className="font-medium text-indigo-600">
                  {team.teamLead.user?.name}
                </span>{" "}
                has been assigned as the Team Lead.
              </p>
            </div>
          </div>
        )}

        {team.members?.length > 0 && (
          <div className="relative">
            <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-green-500 border-4 border-white shadow-sm"></div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Members Added
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {team.members.length} members currently in team
              </p>
              <div className="flex -space-x-2 mt-2 overflow-hidden">
                {team.members.slice(0, 5).map((m, i) => (
                  <div
                    key={i}
                    className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600"
                  >
                    {m.user?.name?.charAt(0)}
                  </div>
                ))}
                {team.members.length > 5 && (
                  <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600">
                    +{team.members.length - 5}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {team.projects?.length > 0 && (
          <div className="relative">
            <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-purple-500 border-4 border-white shadow-sm"></div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Projects Assigned
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {team.projects.length} active projects
              </p>
              <ul className="mt-2 space-y-1">
                {team.projects.slice(0, 2).map((p, i) => (
                  <li
                    key={i}
                    className="text-sm text-gray-600 flex items-center gap-2"
                  >
                    <div className="w-1 h-1 rounded-full bg-purple-400"></div>
                    {p.name || p.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="relative">
          <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-amber-500 border-4 border-white shadow-sm"></div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Status Changed
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Team status is currently set to{" "}
              <StatusBadge status={team.status} size="sm" />
            </p>
          </div>
        </div>

        {team.isDeleted && team.deletedAt && (
          <div className="relative">
            <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-red-500 border-4 border-white shadow-sm"></div>
            <div>
              <p className="text-sm font-semibold text-gray-900">Archived</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {new Date(team.deletedAt).toLocaleString()} by{" "}
                {team.deletedBy?.name || "System"}
              </p>
            </div>
          </div>
        )}
      </div>

      {!team.createdAt && !team.members?.length && !team.isDeleted && (
        <div className="text-center py-8 text-gray-500">
          <Clock size={48} className="mx-auto mb-4 text-gray-300" />
          <p>No activity recorded yet</p>
        </div>
      )}
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return renderOverview();
      case "members":
        return renderMembers();
      case "projects":
        return renderProjects();
      case "performance":
        return renderPerformance();
      case "activity":
        return renderActivity();
      default:
        return renderOverview();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={team.name || "Team Details"}
      size="xl"
    >
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[300px]">{renderTabContent()}</div>

        {/* Audit Trail */}
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-xs font-medium text-gray-400 uppercase mb-3">
            Audit Trail
          </p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-500">Created By</p>
              <p className="text-gray-900 font-medium">
                {team.createdBy?.name || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Created At</p>
              <p className="text-gray-900">
                {team.createdAt
                  ? new Date(team.createdAt).toLocaleString()
                  : "N/A"}
              </p>
            </div>
            {team.isDeleted && (
              <>
                <div>
                  <p className="text-xs text-gray-500">Archived By</p>
                  <p className="text-gray-900 font-medium">
                    {team.deletedBy?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Archived At</p>
                  <p className="text-gray-900">
                    {team.deletedAt
                      ? new Date(team.deletedAt).toLocaleString()
                      : "N/A"}
                  </p>
                </div>
              </>
            )}
            {team.restoredAt && (
              <>
                <div>
                  <p className="text-xs text-gray-500">Restored By</p>
                  <p className="text-gray-900 font-medium">
                    {team.restoredBy?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Restored At</p>
                  <p className="text-gray-900">
                    {team.restoredAt
                      ? new Date(team.restoredAt).toLocaleString()
                      : "N/A"}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default TeamDetailsModal;
