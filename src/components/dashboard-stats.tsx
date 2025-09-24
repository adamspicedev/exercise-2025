import { getDashboardStats } from "@/lib/services/stats";

export async function DashboardStats() {
  // Add artificial delay to simulate the previous behavior for demo purposes
  await new Promise((resolve) => setTimeout(resolve, 800));

  const { totalUsers, totalPosts, totalLikes } = await getDashboardStats();

  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900">Users</h3>
        <p className="text-2xl font-bold text-blue-700">{totalUsers}</p>
      </div>
      <div className="bg-green-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-green-900">Posts</h3>
        <p className="text-2xl font-bold text-green-700">{totalPosts}</p>
      </div>
      <div className="bg-red-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-red-900">Likes</h3>
        <p className="text-2xl font-bold text-red-700">{totalLikes}</p>
      </div>
    </div>
  );
}
