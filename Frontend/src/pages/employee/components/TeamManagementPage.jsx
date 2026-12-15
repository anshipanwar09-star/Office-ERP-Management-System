import { BriefcaseBusiness, ListTodo, UserRound, Users } from "lucide-react";

const getId = (value) => String(value?._id || value || "");

const TeamManagementPage = ({ tasks = [] }) => {
  const teamMap = new Map();
  tasks.forEach((task) => {
    const team = task.team;
    if (!team?._id) return;
    if (!teamMap.has(team._id)) teamMap.set(team._id, { team, tasks: [] });
    teamMap.get(team._id).tasks.push(task);
  });
  const teams = [...teamMap.values()];

  return (
    <section className="px-6 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">My Teams</h2>
        <p className="mt-1 text-sm text-slate-500">Teams connected to tasks assigned to you.</p>
      </div>

      {teams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Users size={22} />
          </div>
          <h3 className="font-semibold text-slate-900">No team tasks yet</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            When a task is assigned to one of your teams, its team details will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {teams.map(({ team, tasks: teamTasks }) => {
            const members = new Map();
            (team.members || []).forEach((member) => members.set(getId(member), member));
            if (team.teamLead) members.set(getId(team.teamLead), team.teamLead);

            return (
              <article key={team._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600"><BriefcaseBusiness size={20} /></div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{team.name || "Team"}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {team.department?.name || "Department not specified"}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    <ListTodo size={13} /> {teamTasks.length} {teamTasks.length === 1 ? "task" : "tasks"}
                  </span>
                </div>

                <div className="p-5">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Users size={16} /> Team members ({members.size})
                  </div>
                  {members.size === 0 ? (
                    <p className="text-sm text-slate-500">Team member details are not available.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {[...members.values()].map((member) => {
                        const memberId = getId(member);
                        const isLead = memberId === getId(team.teamLead);
                        const name = member.user?.name || member.name || member.user?.email || member.email || member.employeeId || "Team member";
                        return (
                          <li key={memberId} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                            <div className="flex min-w-0 items-center gap-3">
                              {member.user?.profile_image ? (
                                <img src={member.user.profile_image} alt="" className="h-9 w-9 rounded-full object-cover" />
                              ) : (
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500"><UserRound size={17} /></span>
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-800">{name}</p>
                                <p className="truncate text-xs text-slate-500">{member.user?.position || member.position || member.user?.email || member.email || "Employee"}</p>
                              </div>
                            </div>
                            {isLead && <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">Team lead</span>}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Assigned team tasks</p>
                  <ul className="space-y-2">
                    {teamTasks.map((task) => (
                      <li key={task._id} className="flex items-center justify-between gap-3 text-sm">
                        <span className="truncate font-medium text-slate-700">{task.title}</span>
                        <span className="shrink-0 rounded-full bg-white px-2 py-1 text-xs capitalize text-slate-600 ring-1 ring-slate-200">
                          {task.status || "assigned"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default TeamManagementPage;
