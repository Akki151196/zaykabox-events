import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Trophy, Star, Award, Users, TrendingUp, Pencil } from "lucide-react";
import type { LoyaltyAccount } from "../../../../shared/schema";

const tierColors: Record<string, string> = {
  Silver: "bg-gray-100 text-gray-700 border-gray-300",
  Gold: "bg-yellow-100 text-yellow-800 border-yellow-300",
  Platinum: "bg-purple-100 text-purple-800 border-purple-300",
};
const tierIcons: Record<string, React.ReactNode> = {
  Silver: <Star className="h-4 w-4" />,
  Gold: <Award className="h-4 w-4" />,
  Platinum: <Trophy className="h-4 w-4" />,
};

const AdminLoyalty = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterTier, setFilterTier] = useState("all");
  const [editingItem, setEditingItem] = useState<LoyaltyAccount | null>(null);
  const [editForm, setEditForm] = useState({ pointsBalance: 0, tier: "Silver" });

  const { data: accounts = [], isLoading } = useQuery<LoyaltyAccount[]>({ queryKey: ["/api/loyalty"] });

  const filtered = accounts
    .filter(a => {
      if (filterTier !== "all" && a.tier !== filterTier) return false;
      if (search && !a.referralCode?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: number; pointsBalance: number; tier: string }) =>
      apiRequest("PATCH", `/api/loyalty/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/loyalty"] }); setEditingItem(null); },
  });

  const totalPoints = accounts.reduce((s, a) => s + a.pointsBalance, 0);
  const silverCount = accounts.filter(a => a.tier === "Silver").length;
  const goldCount = accounts.filter(a => a.tier === "Gold").length;
  const platinumCount = accounts.filter(a => a.tier === "Platinum").length;

  if (isLoading) return <div className="text-muted-foreground">Loading loyalty accounts...</div>;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="h-8 w-8 text-yellow-500" />
        <div>
          <h1 className="text-3xl font-display font-bold">Loyalty Program</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage customer points, tiers, and referrals</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4 mb-6">
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1"><Users className="h-4 w-4" /> Total Members</div>
          <div className="text-2xl font-bold">{accounts.length}</div>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><Star className="h-4 w-4" /> Silver</div>
          <div className="text-2xl font-bold">{silverCount}</div>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-sm text-yellow-600 mb-1"><Award className="h-4 w-4" /> Gold</div>
          <div className="text-2xl font-bold text-yellow-600">{goldCount}</div>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex items-center gap-2 text-sm text-purple-600 mb-1"><Trophy className="h-4 w-4" /> Platinum</div>
          <div className="text-2xl font-bold text-purple-600">{platinumCount}</div>
        </div>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <Input placeholder="Search by referral code..." value={search} onChange={e => setSearch(e.target.value)} className="max-w-xs" />
        <Select value={filterTier} onValueChange={setFilterTier}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tiers</SelectItem>
            <SelectItem value="Silver">Silver</SelectItem>
            <SelectItem value="Gold">Gold</SelectItem>
            <SelectItem value="Platinum">Platinum</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Customer ID</th>
              <th className="text-left px-4 py-3 font-medium">Tier</th>
              <th className="text-left px-4 py-3 font-medium">Points</th>
              <th className="text-left px-4 py-3 font-medium">Total Orders</th>
              <th className="text-left px-4 py-3 font-medium">Total Spend</th>
              <th className="text-left px-4 py-3 font-medium">Referral Code</th>
              <th className="text-left px-4 py-3 font-medium">Member Since</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map(account => (
              <tr key={account.id}>
                <td className="px-4 py-3 font-mono text-xs">CUS-{account.customerId}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full border ${tierColors[account.tier] || ""}`}>
                    {tierIcons[account.tier]} {account.tier}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold">{account.pointsBalance.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3">{account.totalOrders}</td>
                <td className="px-4 py-3">₹{account.totalSpend.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 font-mono text-xs">
                  <Badge variant="outline">{account.referralCode}</Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(account.createdAt).toLocaleDateString("en-IN")}</td>
                <td className="px-4 py-3">
                  <Button variant="ghost" size="icon" onClick={() => { setEditingItem(account); setEditForm({ pointsBalance: account.pointsBalance, tier: account.tier }); }}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center text-muted-foreground py-10">No loyalty accounts found. Accounts are created automatically when customers place orders.</div>}
      </div>

      <Dialog open={!!editingItem} onOpenChange={v => { if (!v) setEditingItem(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Edit Loyalty Account</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Points Balance</Label>
              <Input type="number" value={editForm.pointsBalance} onChange={e => setEditForm(f => ({ ...f, pointsBalance: Number(e.target.value) }))} min={0} />
            </div>
            <div>
              <Label>Tier</Label>
              <Select value={editForm.tier} onValueChange={v => setEditForm(f => ({ ...f, tier: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Silver">Silver</SelectItem>
                  <SelectItem value="Gold">Gold</SelectItem>
                  <SelectItem value="Platinum">Platinum</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={() => updateMutation.mutate({ id: editingItem!.id, ...editForm })} disabled={updateMutation.isPending}>
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminLoyalty;
