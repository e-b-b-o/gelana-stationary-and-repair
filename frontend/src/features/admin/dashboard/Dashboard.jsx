import { useState, useEffect } from "react";
import adminService from "../adminService";
import { getLowStockProducts } from "../../products/productService";
import Spinner from "../../../ui/Spinner";
import { formatCurrency } from "../../../utils/formatCurrency";
import { getImageUrl } from "../../../utils/getImageUrl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CircleDollarSign,
  ShoppingBag,
  Users,
  Box,
  TriangleAlert,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function Dashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDashboard() {
      setIsLoading(true);
      setError(null);
      try {
        const [statsRes, revenueRes, lowStockRes] = await Promise.all([
          adminService.getStats(),
          adminService.getRevenue(),
          getLowStockProducts(),
        ]);
        if (statsRes.status === "success") setStats(statsRes.data);
        if (revenueRes.status === "success") setRevenueData(revenueRes.data);
        if (lowStockRes.status === "success") setLowStock(lowStockRes.data);
      } catch {
        setError(t("admin.failedToLoad"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error || t("admin.failedToLoad")}</AlertDescription>
      </Alert>
    );
  }

  const statCards = [
    {
      title: t("admin.totalRevenue"),
      value: formatCurrency(stats.totalRevenue),
      icon: CircleDollarSign,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: t("admin.totalOrders"),
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: t("admin.totalUsers"),
      value: stats.totalCustomers,
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      title: t("admin.totalProducts"),
      value: stats.activeProducts,
      icon: Box,
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-extrabold text-primary">
          {t("admin.dashboard")}
        </h1>
        <p className="text-muted-foreground">{t("admin.adminPanel")}</p>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <Card
            key={index}
            className="hover:-translate-y-1 hover:shadow-md transition-all duration-300"
          >
            <CardContent className="pt-6 flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${card.bg}`}
              >
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  {card.title}
                </p>
                <p className="text-2xl font-extrabold text-primary">
                  {card.value}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* LOW STOCK ALERTS */}
      {lowStock.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center gap-2 border-b border-gray-100">
            <TriangleAlert className="w-5 h-5 text-yellow-500" />
            <CardTitle className="text-lg">
              {t("adminExtra.lowStockAlerts")}
            </CardTitle>
            <Badge variant="warning" className="ml-auto">
              {lowStock.length}{" "}
              {lowStock.length > 1
                ? t("products.products")
                : t("products.product")}
            </Badge>
          </CardHeader>
          <ul className="divide-y divide-gray-100">
            {lowStock.map((product) => (
              <li
                key={product.id}
                className="flex items-center gap-3 px-6 py-3"
              >
                <img
                  src={getImageUrl(product.image, 200)}
                  alt={product.name}
                  className="w-9 h-9 rounded-md object-cover border border-gray-200"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-primary text-sm truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {product.category}
                  </p>
                </div>
                <Badge
                  variant={product.stock === 0 ? "destructive" : "warning"}
                  className="ml-auto"
                >
                  {product.stock === 0
                    ? t("products.outOfStock")
                    : `${product.stock} ${t("common.available")}`}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* CHARTS SECTION */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {t("adminExtra.revenueOverTime")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 sm:h-80 lg:h-96 w-full -ml-2 sm:ml-0">
            {revenueData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                {t("adminExtra.noRevenueData")}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueData}
                  margin={{
                    top: 10,
                    right: 30,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="colorRevenue"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#222222" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#222222" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f0f0f0"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#666" }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#666" }}
                    tickFormatter={(value) => `ETB ${value}`}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(value),
                      t("adminExtra.revenue"),
                    ]}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "none",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#222222"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
